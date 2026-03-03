import { PrismaClient } from "@prisma/client"
import bcrypt from "bcrypt"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding...")

  // 🔐 Hash password
  const hashedPassword = await bcrypt.hash("123456", 10)

  // 🥧 Tạo category (upsert để không bị lỗi trùng)
  const cakeCategory = await prisma.category.upsert({
    where: { name: "Cake" },
    update: {},
    create: {
      name: "Cake",
    },
  })

  // 🍰 Tạo product
  const chocolateCake = await prisma.product.upsert({
    where: { name: "Chocolate Cake" },
    update: {},
    create: {
      name: "Chocolate Cake",
      description: "Delicious chocolate cake",
      price: 150000,
      image: "cake.jpg",
      categoryId: cakeCategory.id,
    },
  })

  // 👤 Tạo admin user
  const user = await prisma.user.upsert({
    where: { email: "admin@gmail.com" },
    update: {},
    create: {
      email: "admin@gmail.com",
      name: "Admin",
      password: hashedPassword,
      role: "ADMIN",
    },
  })

  // 🛒 Tạo cart cho user
  const cart = await prisma.cart.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
    },
  })

  // ➕ Thêm item vào cart
  await prisma.cartItem.create({
    data: {
      cartId: cart.id,
      productId: chocolateCake.id,
      quantity: 2,
    },
  })

  console.log("✅ Seed done")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })