import "dotenv/config"
import express from "express"
import mongoose from "mongoose"
import amqp from "amqplib"

import Order from "./Order.js"

const app = express()
const PORT = process.env.PORT || 9090

let channel

// ---------- MongoDB ----------
await mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Order DB Connected"))
  .catch(err => {
    console.error("DB connection failed", err)
    process.exit(1)
  })


app.use(express.json())

// ---------- RabbitMQ ----------
const connectRabbitMQ = async () => {
  const connection = await amqp.connect(process.env.RABBIT_URL)
  channel = await connection.createChannel()

  await channel.assertQueue("ORDER", { durable: true })
  await channel.assertQueue("PRODUCT", { durable: true })

  console.log("Order Service connected to RabbitMQ")
}

await connectRabbitMQ()

// ---------- Order Creation ----------
const createOrder = async (products, userEmail) => {
  const totalPrice = products.reduce(
    (sum, p) => sum + p.price,
    0
  )

  return Order.create({
    products,
    userEmail,
    totalPrice
  })
}

// ---------- Consume ORDER Events ----------
channel.consume("ORDER", async msg => {
  if (!msg) return

  console.log("ORDER event received")

  const { products, userEmail } = JSON.parse(msg.content.toString())

  const order = await createOrder(products, userEmail)

  channel.ack(msg)

  channel.sendToQueue(
    "PRODUCT",
    Buffer.from(JSON.stringify({ order })),
    { persistent: true }
  )
})

app.listen(PORT, () =>
  console.log(`Order Service running on ${PORT}`)
)
