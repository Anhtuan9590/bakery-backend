import prisma from "../prisma"
import { OrderStatus } from "@prisma/client"

export const checkoutService = async (
  userId: string,
  recipientName: string,
  phone: string,
  shippingAddress: string
) => {
  // 1️⃣ Lấy cart + product
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  })

  if (!cart || cart.items.length === 0) {
    throw new Error("Cart is empty")
  }

  // 2️⃣ Tính tổng tiền từ DB
  const total = cart.items.reduce((sum, item) => {
    return sum + item.quantity * item.product.price
  }, 0)

  // 3️⃣ Transaction (chuẩn production)
  const order = await prisma.$transaction(async (tx) => {
    // Tạo order
    const newOrder = await tx.order.create({
      data: {
        userId,
        total,
        status: OrderStatus.PENDING,
        recipientName,
        phone,
        shippingAddress,
      },
    })

    // Tạo order items
    for (const item of cart.items) {
      await tx.orderItem.create({
        data: {
          orderId: newOrder.id,
          productId: item.productId,
          quantity: item.quantity,
          price: item.product.price,
        },
      })
    }

    // Clear cart
    await tx.cartItem.deleteMany({
      where: { cartId: cart.id },
    })

    return newOrder
  })

  return order
}