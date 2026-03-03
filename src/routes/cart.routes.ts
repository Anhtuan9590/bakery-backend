import express from "express"
import prisma from "../prisma"
import { authMiddleware } from "../middleware/auth.middleware"

const router = express.Router()

// Add to cart
router.post("/add", authMiddleware, async (req: any, res) => {
  try {
    const userId = req.userId
    const { productId, quantity } = req.body

    if (!productId || !quantity) {
      return res.status(400).json({ error: "Missing fields" })
    }

    let cart = await prisma.cart.findUnique({
      where: { userId },
    })

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      })
    }

    const existingItem = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId },
    })

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      })
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity },
      })
    }

    res.json({ message: "Added to cart" })
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" })
  }
})

// Get my cart
router.get("/", authMiddleware, async (req: any, res) => {
  try {
    const userId = req.userId

    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
    })

    res.json(cart)
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" })
  }
})

export default router