import mongoose from "mongoose"

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: {
      type: String,
      unique: true,
      index: true
    },
    password: String
  },
  {
    timestamps: true,
    versionKey: false
  }
)

export default mongoose.model("User", UserSchema)
