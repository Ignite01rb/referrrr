import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: { type: String, default: "" }, // 🔥 important
});

export default mongoose.model("User", userSchema);