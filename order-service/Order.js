import mongoose from "mongoose"

const OrderSchema = new mongoose.Schema(
  {
    products: [
      {
        product_id: String,
        name: String,
        price: Number
      }
    ],
    userEmail: String,
    totalPrice: Number
  },
  {
    timestamps: true,
    versionKey: false
  }
)

export default mongoose.model("Order", OrderSchema)
