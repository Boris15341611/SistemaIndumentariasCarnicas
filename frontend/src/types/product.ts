export interface Product {
  id: number;
  name: string;
  category: 'mandil' | 'guardapolvo' | 'gorra';
  price: number;
  image: string;
  description: string;
  material: string;
  stock: number;
}

// Datos que se piden al crear o editar un producto (el id lo asigna el backend).
export type ProductInput = Omit<Product, 'id' | 'stock'> & { stock?: number };
