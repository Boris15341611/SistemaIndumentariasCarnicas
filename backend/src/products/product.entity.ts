import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type ProductCategory = 'mandil' | 'guardapolvo' | 'gorra';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: ['mandil', 'guardapolvo', 'gorra'] })
  category: ProductCategory;

  @Column({ type: 'double', default: 0 })
  price: number;

  @Column({ type: 'varchar', length: 500, default: '' })
  image: string;

  @Column({ type: 'varchar', length: 500, default: '' })
  description: string;

  @Column({ type: 'varchar', length: 255, default: '' })
  material: string;

  // El stock vive con el producto para simplificar consultas y pedidos.
  @Column({ type: 'int', default: 15 })
  stock: number;

  // Eliminación lógica: los productos no se borran físicamente.
  @Column({ default: true })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
