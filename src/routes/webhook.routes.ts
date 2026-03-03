import express from "express"
import stripe from "../lib/stripe"
import prisma from "../prisma"
import { OrderStatus } from "@prisma/client"

const router = express.Router()

router.post(
  "/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"] as string

    let event

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET!
      )
    } catch (err) {
      return res.status(400).send(`Webhook Error`)
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as any
      const orderId = session.metadata.orderId

      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: { status: OrderStatus.COMPLETED },
        })

        const order = await prisma.order.findUnique({
          where: { id: orderId },
        })

        if (order) {
          await prisma.cart.deleteMany({
            where: { userId: order.userId },
          })
        }
      }
    }

    res.json({ received: true })
  }
)

export default router