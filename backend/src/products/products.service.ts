import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product, ProductCategory } from './product.entity';

export interface ProductInput {
  name: string;
  category: ProductCategory;
  price: number;
  image?: string;
  description?: string;
  material?: string;
  stock?: number;
}

const normalizeCategory = (value: unknown): ProductCategory => {
  if (value === 'mandil' || value === 'guardapolvo' || value === 'gorra') {
    return value;
  }
  throw new BadRequestException('La categoría no es válida.');
};

const normalizePrice = (value: unknown): number => {
  const price = Number(value);
  if (!Number.isFinite(price) || price <= 0) {
    throw new BadRequestException('El precio debe ser un número mayor que 0.');
  }
  return Math.round(price * 100) / 100;
};

const normalizeStock = (value: unknown, fallback = 15): number => {
  if (value === undefined || value === null || value === '') return fallback;
  const stock = Math.floor(Number(value));
  if (!Number.isFinite(stock) || stock < 0) {
    throw new BadRequestException('El stock debe ser un número mayor o igual a 0.');
  }
  return stock;
};

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
  ) {}

  findAll(): Promise<Product[]> {
    return this.products.find({ where: { active: true }, order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.products.findOne({ where: { id, active: true } });
    if (!product) {
      throw new NotFoundException('El producto no existe.');
    }
    return product;
  }

  async create(input: ProductInput): Promise<Product> {
    const name = (input?.name ?? '').trim();
    if (!name) {
      throw new BadRequestException('El nombre del producto es obligatorio.');
    }

    const product = this.products.create({
      name,
      category: normalizeCategory(input?.category),
      price: normalizePrice(input?.price),
      image: (input?.image ?? '').trim(),
      description: (input?.description ?? '').trim(),
      material: (input?.material ?? '').trim(),
      stock: normalizeStock(input?.stock),
      active: true,
    });

    return this.products.save(product);
  }

  async update(id: number, input: Partial<ProductInput>): Promise<Product> {
    const product = await this.findOne(id);

    if (input.name !== undefined) {
      const name = input.name.trim();
      if (!name) throw new BadRequestException('El nombre del producto es obligatorio.');
      product.name = name;
    }
    if (input.category !== undefined) {
      product.category = normalizeCategory(input.category);
    }
    if (input.price !== undefined) {
      product.price = normalizePrice(input.price);
    }
    if (input.image !== undefined) {
      product.image = input.image.trim();
    }
    if (input.description !== undefined) {
      product.description = input.description.trim();
    }
    if (input.material !== undefined) {
      product.material = input.material.trim();
    }
    if (input.stock !== undefined) {
      product.stock = normalizeStock(input.stock, product.stock);
    }

    return this.products.save(product);
  }

  async remove(id: number): Promise<void> {
    const product = await this.findOne(id);
    product.active = false;
    await this.products.save(product);
  }

  // Usado por el módulo de stock.
  async setStock(id: number, quantity: number): Promise<Product> {
    const product = await this.findOne(id);
    product.stock = normalizeStock(quantity, 0);
    return this.products.save(product);
  }
}
