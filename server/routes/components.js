const express = require("express")
const { body, validationResult } = require("express-validator")
const Component = require("../models/Component")
const { auth, adminAuth } = require("../middleware/auth")

const router = express.Router()

// @route   GET /api/components
// @desc    Get components by category
// @access  Public
router.get("/", async (req, res) => {
  try {
    const { category } = req.query

    const query = { isActive: true }
    if (category) {
      query.category = category
    }

    const components = await Component.find(query).sort({ price: 1 })
    res.json(components)
  } catch (error) {
    console.error(error.message)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/components/:id
// @desc    Get component by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const component = await Component.findById(req.params.id)

    if (!component) {
      return res.status(404).json({ message: "Component not found" })
    }

    res.json(component)
  } catch (error) {
    console.error(error.message)
    if (error.kind === "ObjectId") {
      return res.status(404).json({ message: "Component not found" })
    }
    res.status(500).json({ message: "Server error" })
  }
})

// @route   POST /api/components
// @desc    Add new component (Admin only)
// @access  Private/Admin
router.post(
  "/",
  [
    adminAuth,
    body("category").isIn(["CPU", "Motherboard", "RAM", "Storage", "PSU", "Case"]).withMessage("Invalid category"),
    body("name").trim().isLength({ min: 1 }).withMessage("Name is required"),
    body("brand").trim().isLength({ min: 1 }).withMessage("Brand is required"),
    body("price").isNumeric().withMessage("Price must be a number"),
    body("stock").isInt({ min: 0 }).withMessage("Stock must be a non-negative integer"),
    body("imageUrl").isURL().withMessage("Image URL must be valid"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const component = new Component(req.body)
      await component.save()

      res.status(201).json(component)
    } catch (error) {
      console.error(error.message)
      res.status(500).json({ message: "Server error" })
    }
  },
)

// @route   PUT /api/components/:id
// @desc    Update component (Admin only)
// @access  Private/Admin
router.put(
  "/:id",
  [
    adminAuth,
    body("category").optional().isIn(["CPU", "Motherboard", "RAM", "Storage", "PSU", "Case"]),
    body("name").optional().trim().isLength({ min: 1 }),
    body("brand").optional().trim().isLength({ min: 1 }),
    body("price").optional().isNumeric(),
    body("stock").optional().isInt({ min: 0 }),
    body("imageUrl").optional().isURL(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const component = await Component.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })

      if (!component) {
        return res.status(404).json({ message: "Component not found" })
      }

      res.json(component)
    } catch (error) {
      console.error(error.message)
      if (error.kind === "ObjectId") {
        return res.status(404).json({ message: "Component not found" })
      }
      res.status(500).json({ message: "Server error" })
    }
  },
)

// @route   DELETE /api/components/:id
// @desc    Delete component (Admin only)
// @access  Private/Admin
router.delete("/:id", adminAuth, async (req, res) => {
  try {
    const component = await Component.findByIdAndDelete(req.params.id)

    if (!component) {
      return res.status(404).json({ message: "Component not found" })
    }

    res.json({ message: "Component deleted successfully" })
  } catch (error) {
    console.error(error.message)
    if (error.kind === "ObjectId") {
      return res.status(404).json({ message: "Component not found" })
    }
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
