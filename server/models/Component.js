const mongoose = require("mongoose")

const componentSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      enum: ["CPU", "Motherboard", "RAM", "Storage", "PSU", "Case"],
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    brand: {
      type: String,
      required: true,
      trim: true,
    },
    specs: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

// Index for efficient queries
componentSchema.index({ category: 1, isActive: 1 })
componentSchema.index({ price: 1 })

module.exports = mongoose.model("Component", componentSchema)
