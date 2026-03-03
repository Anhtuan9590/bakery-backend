import { Controller, Get, Post, Body, Param, Delete, Patch } from '@nestjs/common';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(private service: CartService) {}

  @Get(':userId')
  getCart(@Param('userId') userId: string) {
    return this.service.getCart(userId);
  }

  @Post('add')
  addToCart(
    @Body() body: { userId: string; productId: string; quantity: number },
  ) {
    return this.service.addToCart(
      body.userId,
      body.productId,
      body.quantity,
    );
  }

  @Patch('update/:id')
  updateQuantity(
    @Param('id') id: string,
    @Body() body: { quantity: number },
  ) {
    return this.service.updateQuantity(id, body.quantity);
  }

  @Delete(':id')
  removeItem(@Param('id') id: string) {
    return this.service.removeItem(id);
  }
}