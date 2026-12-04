import { Module } from '@nestjs/common';
import { ProductsModule } from '../products/products.module';
import { StockController } from './stock.controller';

@Module({
  imports: [ProductsModule],
  controllers: [StockController],
})
export class StockModule {}
