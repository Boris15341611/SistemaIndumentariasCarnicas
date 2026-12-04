import { Body, Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { ProductsService } from '../products/products.service';

interface StockBody {
  quantity: number;
}

@Controller('stock')
export class StockController {
  constructor(private readonly productsService: ProductsService) {}

  // Devuelve el stock actual de cada producto activo.
  @Get()
  async findAll() {
    const products = await this.productsService.findAll();
    return products.map((product) => ({ productId: product.id, quantity: product.stock }));
  }

  @Patch(':productId')
  async update(
    @Param('productId', ParseIntPipe) productId: number,
    @Body() body: StockBody,
  ) {
    const product = await this.productsService.setStock(productId, body?.quantity);
    return { productId: product.id, quantity: product.stock };
  }
}
