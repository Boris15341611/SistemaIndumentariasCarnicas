import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';
import { OrderItem } from './order-item.entity';
import { Order, OrderStatus } from './order.entity';

export interface OrderItemInput {
  productId: number;
  quantity: number;
}

export interface CreateOrderInput {
  userId: number;
  items: OrderItemInput[];
}

const STATUSES: OrderStatus[] = ['pendiente', 'confirmado', 'entregado', 'cancelado'];

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orders: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItems: Repository<OrderItem>,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  findAll(): Promise<Order[]> {
    return this.orders.find({
      where: { active: true },
      relations: { items: true },
      order: { id: 'DESC' },
    });
  }

  findByUser(userId: number): Promise<Order[]> {
    return this.orders.find({
      where: { userId, active: true },
      relations: { items: true },
      order: { id: 'DESC' },
    });
  }

  async create(input: CreateOrderInput): Promise<Order> {
    const userId = Number(input?.userId);
    const items = Array.isArray(input?.items) ? input.items : [];

    if (!Number.isInteger(userId) || userId <= 0) {
      throw new BadRequestException('La cuenta del pedido no es válida.');
    }
    if (items.length === 0) {
      throw new BadRequestException('El pedido no tiene productos.');
    }

    const user = await this.users.findOne({ where: { id: userId, active: true } });
    if (!user) {
      throw new NotFoundException('La cuenta no existe.');
    }

    const order = this.orders.create({
      userId,
      customerName: user.username,
      customerEmail: user.email,
      status: 'pendiente',
      total: 0,
      active: true,
      items: [],
    });

    let total = 0;
    const productsToUpdate: Product[] = [];

    for (const raw of items) {
      const productId = Number(raw?.productId);
      const quantity = Math.floor(Number(raw?.quantity));

      if (!Number.isInteger(productId) || productId <= 0) {
        throw new BadRequestException('Uno de los productos del pedido no es válido.');
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        throw new BadRequestException('Las cantidades del pedido deben ser mayores que 0.');
      }

      const product = await this.products.findOne({
        where: { id: productId, active: true },
      });
      if (!product) {
        throw new NotFoundException('Uno de los productos ya no está disponible.');
      }
      if (product.stock < quantity) {
        throw new BadRequestException(
          `Stock insuficiente para "${product.name}". Disponible: ${product.stock}.`,
        );
      }

      const unitPrice = product.price;
      const subtotal = Math.round(unitPrice * quantity * 100) / 100;
      total += subtotal;

      order.items.push(
        this.orderItems.create({
          productId: product.id,
          productName: product.name,
          quantity,
          unitPrice,
          subtotal,
        }),
      );

      product.stock -= quantity;
      productsToUpdate.push(product);
    }

    order.total = Math.round(total * 100) / 100;

    const saved = await this.orders.save(order);
    await this.products.save(productsToUpdate);

    return (await this.orders.findOne({
      where: { id: saved.id },
      relations: { items: true },
    })) as Order;
  }

  async updateStatus(id: number, status: OrderStatus): Promise<Order> {
    if (!STATUSES.includes(status)) {
      throw new BadRequestException('El estado del pedido no es válido.');
    }

    const order = await this.orders.findOne({ where: { id, active: true } });
    if (!order) {
      throw new NotFoundException('El pedido no existe.');
    }

    order.status = status;
    await this.orders.save(order);

    return (await this.orders.findOne({
      where: { id },
      relations: { items: true },
    })) as Order;
  }

  async remove(id: number): Promise<void> {
    const order = await this.orders.findOne({ where: { id, active: true } });
    if (!order) {
      throw new NotFoundException('El pedido no existe.');
    }

    order.active = false;
    await this.orders.save(order);
  }
}
