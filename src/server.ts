import express from "express"
import cors from "cors"
import dotenv from "dotenv"

import orderRoutes from "./routes/order.routes"
import productRoutes from "./routes/product.routes"
import cartRoutes from "./routes/cart.routes"
import { register, login } from "./services/auth.service"
import webhookRoutes from "./routes/webhook.routes"
dotenv.config()

const app = express()
app.use("/webhook", webhookRoutes)
app.use(cors())
app.use(express.json())

/* ================= ROOT ================= */

app.get("/", (req, res) => {
  res.send("Bakery API is running 🚀")
})

/* ================= AUTH ================= */

app.post("/auth/register", async (req, res) => {
  try {
    const { email, password, name } = req.body
    const user = await register(email, password, name)
    res.json(user)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body
    const result = await login(email, password)
    res.json(result)
  } catch (error: any) {
    res.status(400).json({ error: error.message })
  }
})

/* ================= ROUTES ================= */

app.use("/products", productRoutes)
app.use("/cart", cartRoutes)
app.use("/orders", orderRoutes)

/* ================= SERVER ================= */

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})