import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { OrderItem } from './order-item.entity';

export type OrderStatus = 'pendiente' | 'confirmado' | 'entregado' | 'cancelado';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @Column({ type: 'varchar', length: 120 })
  customerName: string;

  @Column({ type: 'varchar', length: 180 })
  customerEmail: string;

  @Column({
    type: 'enum',
    enum: ['pendiente', 'confirmado', 'entregado', 'cancelado'],
    default: 'pendiente',
  })
  status: OrderStatus;

  @Column({ type: 'double', default: 0 })
  total: number;

  // Eliminación lógica del pedido.
  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true, eager: true })
  items: OrderItem[];
}
