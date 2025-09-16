const mongoose = require("mongoose")

const buildSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    selectedComponents: [
      {
        category: {
          type: String,
          required: true,
          enum: ["CPU", "Motherboard", "RAM", "Storage", "PSU", "Case"],
        },
        componentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Component",
          required: true,
        },
      },
    ],
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    buildName: {
      type: String,
      default: "My Custom Build",
    },
    status: {
      type: String,
      enum: ["draft", "saved", "ordered"],
      default: "saved",
    },
  },
  {
    timestamps: true,
  },
)

// Index for user builds
buildSchema.index({ userId: 1, createdAt: -1 })

module.exports = mongoose.model("Build", buildSchema)
