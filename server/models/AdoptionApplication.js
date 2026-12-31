const mongoose = require("mongoose");

const adoptionApplicationSchema = new mongoose.Schema({
  animal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "AdoptionAnimal",
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  organisation: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Organisation",
    required: true
  },
  message: { type: String, required: true, trim: true, maxlength: 1500 },
  phone: { type: String, required: true, trim: true },
  address: { type: String, required: true, trim: true },
  experience: { type: String, default: "", trim: true, maxlength: 1500 },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending"
  },
  organisationNote: { type: String, default: "", trim: true, maxlength: 1000 }
}, { timestamps: true });

adoptionApplicationSchema.index({ animal: 1, user: 1 }, { unique: true });
adoptionApplicationSchema.index({ organisation: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model("AdoptionApplication", adoptionApplicationSchema);
