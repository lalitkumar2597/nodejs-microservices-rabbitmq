import mongoose from "mongoose"

const ProductSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    price: Number,
  },
  {
    timestamps: true,
    versionKey: false
  }
)

export default mongoose.model("product", ProductSchema)
