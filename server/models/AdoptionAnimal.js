const mongoose = require("mongoose");

const adoptionAnimalSchema = new mongoose.Schema({
  organisation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Organisation",
    default: null
  },
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ["dog", "cat", "other"], required: true },
  breed: { type: String, default: "Mixed Breed", trim: true },
  age: { type: String, required: true, trim: true },
  gender: { type: String, enum: ["Male", "Female"], required: true },
  description: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  image: { type: String, default: "", trim: true },
  status: { type: String, enum: ["available", "adopted", "pending"], default: "available" },
  shelter: { type: String, default: "KindLink Partner Shelter", trim: true },
  contact: { type: String, default: "", trim: true }
}, { timestamps: true });

adoptionAnimalSchema.index({ status: 1, type: 1, location: 1, createdAt: -1 });

module.exports = mongoose.model("AdoptionAnimal", adoptionAnimalSchema);
