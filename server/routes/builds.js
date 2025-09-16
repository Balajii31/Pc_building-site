const express = require("express")
const { body, validationResult } = require("express-validator")
const Build = require("../models/Build")
const Component = require("../models/Component")
const { auth, adminAuth } = require("../middleware/auth")

const router = express.Router()

// @route   POST /api/builds
// @desc    Save a user's build
// @access  Private
router.post(
  "/",
  [
    auth,
    body("selectedComponents").isArray().withMessage("Selected components must be an array"),
    body("totalPrice").isNumeric().withMessage("Total price must be a number"),
    body("buildName").optional().trim().isLength({ min: 1 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() })
      }

      const { selectedComponents, totalPrice, buildName } = req.body

      // Validate that all components exist
      for (const comp of selectedComponents) {
        const component = await Component.findById(comp.componentId)
        if (!component) {
          return res.status(400).json({ message: `Component ${comp.componentId} not found` })
        }
      }

      const build = new Build({
        userId: req.user._id,
        selectedComponents,
        totalPrice,
        buildName: buildName || "My Custom Build",
      })

      await build.save()
      await build.populate("selectedComponents.componentId")

      res.status(201).json(build)
    } catch (error) {
      console.error(error.message)
      res.status(500).json({ message: "Server error" })
    }
  },
)

// @route   GET /api/builds
// @desc    Get user's builds
// @access  Private
router.get("/", auth, async (req, res) => {
  try {
    const builds = await Build.find({ userId: req.user._id })
      .populate("selectedComponents.componentId")
      .sort({ createdAt: -1 })

    res.json(builds)
  } catch (error) {
    console.error(error.message)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/builds/:id
// @desc    Get build by ID
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const build = await Build.findById(req.params.id)
      .populate("selectedComponents.componentId")
      .populate("userId", "name email")

    if (!build) {
      return res.status(404).json({ message: "Build not found" })
    }

    // Check if user owns the build or is admin
    if (build.userId._id.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" })
    }

    res.json(build)
  } catch (error) {
    console.error(error.message)
    if (error.kind === "ObjectId") {
      return res.status(404).json({ message: "Build not found" })
    }
    res.status(500).json({ message: "Server error" })
  }
})

// @route   GET /api/builds/admin/all
// @desc    Get all builds (Admin only)
// @access  Private/Admin
router.get("/admin/all", adminAuth, async (req, res) => {
  try {
    const builds = await Build.find()
      .populate("selectedComponents.componentId")
      .populate("userId", "name email")
      .sort({ createdAt: -1 })

    res.json(builds)
  } catch (error) {
    console.error(error.message)
    res.status(500).json({ message: "Server error" })
  }
})

// @route   DELETE /api/builds/:id
// @desc    Delete build
// @access  Private
router.delete("/:id", auth, async (req, res) => {
  try {
    const build = await Build.findById(req.params.id)

    if (!build) {
      return res.status(404).json({ message: "Build not found" })
    }

    // Check if user owns the build or is admin
    if (build.userId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" })
    }

    await Build.findByIdAndDelete(req.params.id)
    res.json({ message: "Build deleted successfully" })
  } catch (error) {
    console.error(error.message)
    if (error.kind === "ObjectId") {
      return res.status(404).json({ message: "Build not found" })
    }
    res.status(500).json({ message: "Server error" })
  }
})

module.exports = router
