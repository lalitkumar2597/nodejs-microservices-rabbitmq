import "dotenv/config"

import express from "express"
import mongoose from "mongoose"
import jwt from "jsonwebtoken"
import User from "./User.js"

const app = express()
const PORT = process.env.PORT_ONE || 7070

await mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Auth-Service DB Connected"))
  .catch(err => {
    console.error("DB connection failed", err)
    process.exit(1)
  })

app.use(express.json())

app.post("/auth/register", async (req, res) => {
  const { email, password, name } = req.body

  const exists = await User.findOne({ email })
  if (exists)
    return res.status(409).json({ message: "User already exists" })

  const user = await User.create({ email, password, name })
  res.status(201).json(user)
})

app.post("/auth/login", async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email })
  if (!user)
    return res.status(404).json({ message: "User not found" })

  if (password !== user.password)
    return res.status(401).json({ message: "Invalid password" })

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  )

  res.json({ token })
})

app.listen(PORT, () =>
  console.log(`Auth-Service running on port ${PORT}`)
)
