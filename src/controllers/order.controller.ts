import { Request, Response } from "express"
import prisma from "../prisma"
import stripe from "../lib/stripe"
import { OrderStatus } from "@prisma/client"

/* ================= CHECKOUT ================= */

export const checkoutController = async (
  req: Request & { userId?: string },
  res: Response
) => {
  try {
    const userId = req.userId

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" })
    }

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    })

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Cart is empty" })
    }

    // ✅ Tính tổng tiền
    const total = cart.items.reduce((sum, item) => {
      return sum + item.quantity * item.product.price
    }, 0)

    // ✅ 1️⃣ Tạo order trước (KHÔNG nested create)
    const { recipientName, phone, shippingAddress } = req.body

    if (!recipientName || !phone || !shippingAddress) {
  return res.status(400).json({ error: "Missing shipping information" })
    }

    const order = await prisma.order.create({
        data: {
            userId,
            total,
            status: OrderStatus.PENDING,
            recipientName: String(recipientName),
            phone: String(phone),
            shippingAddress: String(shippingAddress),
        },
    })

    // ✅ 2️⃣ Tạo order items riêng
    await prisma.orderItem.createMany({
      data: cart.items.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.product.price,
      })),
    })

    // ✅ 3️⃣ Tạo Stripe session
    const lineItems = cart.items.map((item) => ({
      price_data: {
        currency: "vnd",
        product_data: {
          name: item.product.name,
        },
        unit_amount: item.product.price,
      },
      quantity: item.quantity,
    }))

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: "http://localhost:3000/success",
      cancel_url: "http://localhost:3000/cancel",
      metadata: {
        orderId: order.id,
      },
    })

    return res.json({ url: session.url })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: "Checkout failed" })
  }
}

/* ================= GET MY ORDERS ================= */

export const getMyOrders = async (
  req: Request & { userId?: string },
  res: Response
) => {
  try {
    const userId = req.userId

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" })
    }

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return res.json(orders)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: "Failed to fetch orders" })
  }
}