import prisma from "../prisma"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

export const register = async (
  email: string,
  password: string,
  name: string
) => {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  })

  if (existingUser) {
    throw new Error("Email already exists")
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
    },
  })

  return user
}

export const login = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user) {
    throw new Error("User not found")
  }

  const isMatch = await bcrypt.compare(password, user.password)

  if (!isMatch) {
    throw new Error("Wrong password")
  }

  const token = jwt.sign(
    { userId: user.id,
      role: user.role },  
    process.env.JWT_SECRET || "secretkey",
    { expiresIn: "7d" }
  )

  const { password: _, ...userWithoutPassword } = user

return {
  user: userWithoutPassword,
  token,
}
}