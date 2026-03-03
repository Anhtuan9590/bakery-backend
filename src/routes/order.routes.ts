import express, {Request, Response} from "express"
import prisma from "../prisma"
import { checkoutController } from "../controllers/order.controller"
import { authMiddleware } from "../middleware/auth.middleware"
import { adminOnly } from "../middleware/admin.middleware"
import { OrderStatus } from "@prisma/client"

const router = express.Router()

/* ================= USER ================= */

// Checkout
router.post("/checkout", authMiddleware, checkoutController)

// Get my orders
router.get("/", authMiddleware, async (req: any, res) => {
  try {
    const userId = req.userId

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    res.json(orders)
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" })
  }
})

/* ================= ADMIN ================= */

// Update order status
router.patch(
  "/admin/:id/status",
  authMiddleware,
  adminOnly,
  async (
    req: Request<{ id: string }>,
    res: Response
  ) => {
    try {
      const { id } = req.params
      const { status } = req.body

      if (!status || !Object.values(OrderStatus).includes(status as OrderStatus)) {
        return res.status(400).json({ error: "Invalid status" })
      }

      const order = await prisma.order.update({
        where: { id },
        data: { status },
      })

      res.json(order)
    } catch (error) {
      res.status(500).json({ error: "Something went wrong" })
    }
  }
)
// Admin: Get all orders
router.get(
  "/admin",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const orders = await prisma.order.findMany({
        include: {
          user: true,
          items: {
            include: { product: true },
          },
        },
        orderBy: { createdAt: "desc" },
      })

      res.json(orders)
    } catch (error) {
      res.status(500).json({ error: "Something went wrong" })
    }
  }
)

router.get(
  "/admin/dashboard",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      // Tổng doanh thu
      const revenue = await prisma.order.aggregate({
        _sum: { total: true },
        where: { status: OrderStatus.COMPLETED },
      })

      // Tổng đơn
      const totalOrders = await prisma.order.count()

      // Tổng user
      const totalUsers = await prisma.user.count()

      // Best selling products
      const bestSelling = await prisma.orderItem.groupBy({
        by: ["productId"],
        _sum: { quantity: true },
        orderBy: {
          _sum: { quantity: "desc" },
        },
        take: 5,
      })

      const products = await prisma.product.findMany({
        where: {
          id: {
            in: bestSelling.map((item) => item.productId),
          },
        },
      })

      res.json({
        totalRevenue: revenue._sum.total || 0,
        totalOrders,
        totalUsers,
        bestSellingProducts: products,
      })
    } catch (error) {
      res.status(500).json({ error: "Something went wrong" })
    }
  }
)

router.get(
  "/admin/revenue-by-month",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const orders = await prisma.order.findMany({
        where: { status: "COMPLETED" },
      })

      const monthly = {}

      orders.forEach((order) => {
        const month = new Date(order.createdAt).getMonth() + 1

        if (!monthly[month]) monthly[month] = 0
        monthly[month] += order.total
      })

      res.json(monthly)
    } catch (error) {
      res.status(500).json({ error: "Something went wrong" })
    }
  }
)
export default router