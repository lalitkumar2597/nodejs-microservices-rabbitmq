import "dotenv/config"
import express from "express"
import mongoose from "mongoose"
import amqp from "amqplib"

import Product from "./Product.js"
import isAuthenticated from "../isAuthenticated.js"

const app = express()
const PORT = process.env.PORT || 8080

let channel

// ---------- MongoDB ----------
await mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Product-Service DB Connected"))
  .catch(err => {
    console.error("DB connection failed", err)
    process.exit(1)
  })

app.use(express.json())

// ---------- RabbitMQ ----------
const connectRabbit = async () => {
  const connection = await amqp.connect(process.env.RABBIT_URL)
  channel = await connection.createChannel()

  await channel.assertQueue("ORDER", { durable: true })
  await channel.assertQueue("PRODUCT", { durable: true })

  console.log("Product Service connected to RabbitMQ")
}

await connectRabbit()


// ---------- Buy Product ----------
app.post("/product/buy", isAuthenticated, async (req, res) => {
  const { ids } = req.body

  const products = await Product.find({
    _id: { $in: ids }
  })

  channel.sendToQueue(
    "ORDER",
    Buffer.from(
      JSON.stringify({
        products,
        userEmail: req.user.email
      })
    ),
    { persistent: true }
  )

  return res.json({
    message: "Order placed",
    products
  })
})

// ---------- Create Product ----------
app.post("/product/create", isAuthenticated, async (req, res) => {
  const { name, description, price } = req.body

  const product = await Product.create({
    name,
    description,
    price
  })

  res.status(201).json(product)
})

app.listen(PORT, () =>
  console.log(`Product Service running on ${PORT}`)
)
