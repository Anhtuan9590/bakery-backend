import express from "express"
import prisma from "../prisma"
import { authMiddleware } from "../middleware/auth.middleware"
import { adminOnly } from "../middleware/admin.middleware"

const router = express.Router()

// Get all products
router.get("/", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { category: true },
    })

    res.json(products)
  } catch (error) {
    res.status(500).json({ error: "Something went wrong" })
  }
})

// Create product

router.post(
  "/admin",
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const { name, description, price, image, categoryId } = req.body

      const product = await prisma.product.create({
        data: {
          name: String(name),
          description: String(description), // ✅ thêm dòng này
          price: Number(price),
          image: image ? String(image) : null,
          categoryId: String(categoryId),
        },
      })

      res.json(product)
    } catch (error) {
      res.status(500).json({ error: "Something went wrong" })
    }
  }
)

export default router