import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from '../products/product.entity';
import { assertStrongPassword, hashPassword } from '../users/password';
import { User } from '../users/user.entity';

// Datos iniciales: se insertan solo si las tablas están vacías.
const SEED_USERS = [
  {
    username: 'admin',
    email: 'admin@carnicospro.com',
    role: 'admin' as const,
  },
  {
    username: 'vendedor',
    email: 'vendedor@carnicospro.com',
    password: '123456',
    role: 'empleado' as const,
  },
];

const SEED_PRODUCTS = [
  {
    name: 'Mandil Térmico e Impermeable PVC',
    category: 'mandil' as const,
    price: 45,
    image:
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=400',
    description:
      'Mandil ultra resistente de PVC ideal para alta exposición a agua, sangre y grasas.',
    material: 'PVC pesado 100% impermeabilizado',
    stock: 15,
  },
  {
    name: 'Gorra Blanca Reforzada',
    category: 'gorra' as const,
    price: 65,
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=400',
    description:
      'Gorra industrial con broches de presión y tela resistente a lavados continuos.',
    material: 'Gabardina pesada / Tratamiento antimanchas',
    stock: 15,
  },
  {
    name: 'Mandil de Cuero Sintético Ergonómico',
    category: 'mandil' as const,
    price: 55,
    image:
      'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=400',
    description:
      'Diseñado con tiras cruzadas en la espalda para evitar la fatiga en el cuello.',
    material: 'Cuero sintético de alto calibre',
    stock: 15,
  },
  {
    name: 'Guardapolvo Impermeable de Faenado',
    category: 'guardapolvo' as const,
    price: 75,
    image:
      'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=400',
    description:
      'Protección completa con capucha y ajustes elásticos en muñecas para salas de desposte.',
    material: 'Poliuretano flexible de alta durabilidad',
    stock: 15,
  },
  {
    name: 'Gorra Cofia Sanitaria Ajustable',
    category: 'gorra' as const,
    price: 15,
    image:
      'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&q=80&w=400',
    description:
      'Cofia ergonómica con malla respirable y elástico de ajuste para la industria alimentaria.',
    material: 'Algodón y Malla Poliéster',
    stock: 15,
  },
];

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(Product)
    private readonly products: Repository<Product>,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedUsers();
    await this.seedProducts();
  }

  private async seedUsers(): Promise<void> {
    const total = await this.users.count();
    if (total > 0) return;

    const adminPassword = this.config.get<string>('ADMIN_INITIAL_PASSWORD', '').trim();
    try {
      assertStrongPassword(adminPassword);
    } catch {
      throw new Error(
        'Configura ADMIN_INITIAL_PASSWORD con una contraseña fuerte de hasta 72 bytes antes de inicializar la base de datos.',
      );
    }

    const users = await Promise.all(
      SEED_USERS.map(async (user) =>
        this.users.create({
          ...user,
          password: await hashPassword(user.role === 'admin' ? adminPassword : user.password),
          active: true,
        }),
      ),
    );
    await this.users.save(users);
    this.logger.log('Usuarios iniciales creados');
  }

  private async seedProducts(): Promise<void> {
    const total = await this.products.count();
    if (total > 0) return;

    await this.products.save(
      SEED_PRODUCTS.map((product) => this.products.create({ ...product, active: true })),
    );
    this.logger.log(`Catálogo inicial creado con ${SEED_PRODUCTS.length} productos`);
  }
}
