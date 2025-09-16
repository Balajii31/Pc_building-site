const mongoose = require("mongoose")
require("dotenv").config()

const Component = require("../models/Component")
const User = require("../models/User")

const seedComponents = [
  // CPUs
  {
    category: "CPU",
    name: "Intel Core i5-12400F",
    brand: "Intel",
    specs: {
      cores: 6,
      threads: 12,
      baseClock: "2.5 GHz",
      boostClock: "4.4 GHz",
      socket: "LGA1700",
      tdp: "65W",
    },
    price: 159.99,
    stock: 25,
    imageUrl: "https://via.placeholder.com/300x200?text=Intel+i5-12400F",
  },
  {
    category: "CPU",
    name: "AMD Ryzen 5 7600X",
    brand: "AMD",
    specs: {
      cores: 6,
      threads: 12,
      baseClock: "4.7 GHz",
      boostClock: "5.3 GHz",
      socket: "AM5",
      tdp: "105W",
    },
    price: 249.99,
    stock: 18,
    imageUrl: "https://via.placeholder.com/300x200?text=AMD+Ryzen+5+7600X",
  },
  {
    category: "CPU",
    name: "Intel Core i7-13700K",
    brand: "Intel",
    specs: {
      cores: 16,
      threads: 24,
      baseClock: "3.4 GHz",
      boostClock: "5.4 GHz",
      socket: "LGA1700",
      tdp: "125W",
    },
    price: 409.99,
    stock: 12,
    imageUrl: "https://via.placeholder.com/300x200?text=Intel+i7-13700K",
  },

  // Motherboards
  {
    category: "Motherboard",
    name: "ASRock B550M-HDV",
    brand: "ASRock",
    specs: {
      socket: "AM4",
      chipset: "B550",
      formFactor: "Micro-ATX",
      memorySlots: 2,
      maxMemory: "64GB",
      pciSlots: "1x PCIe 4.0 x16",
    },
    price: 69.99,
    stock: 30,
    imageUrl: "https://via.placeholder.com/300x200?text=ASRock+B550M-HDV",
  },
  {
    category: "Motherboard",
    name: "MSI B660M PRO-VDH",
    brand: "MSI",
    specs: {
      socket: "LGA1700",
      chipset: "B660",
      formFactor: "Micro-ATX",
      memorySlots: 4,
      maxMemory: "128GB",
      pciSlots: "1x PCIe 4.0 x16, 1x PCIe 3.0 x16",
    },
    price: 89.99,
    stock: 22,
    imageUrl: "https://via.placeholder.com/300x200?text=MSI+B660M+PRO-VDH",
  },

  // RAM
  {
    category: "RAM",
    name: "TeamGroup Elite DDR5-5600 16GB",
    brand: "TeamGroup",
    specs: {
      capacity: "16GB",
      type: "DDR5",
      speed: "5600 MHz",
      modules: "2x8GB",
      latency: "CL46",
      voltage: "1.1V",
    },
    price: 89.99,
    stock: 45,
    imageUrl: "https://via.placeholder.com/300x200?text=TeamGroup+DDR5+16GB",
  },
  {
    category: "RAM",
    name: "Corsair Vengeance LPX DDR4-3200 32GB",
    brand: "Corsair",
    specs: {
      capacity: "32GB",
      type: "DDR4",
      speed: "3200 MHz",
      modules: "2x16GB",
      latency: "CL16",
      voltage: "1.35V",
    },
    price: 119.99,
    stock: 28,
    imageUrl: "https://via.placeholder.com/300x200?text=Corsair+DDR4+32GB",
  },

  // Storage
  {
    category: "Storage",
    name: "Samsung 990 Pro 1TB NVMe SSD",
    brand: "Samsung",
    specs: {
      capacity: "1TB",
      type: "NVMe SSD",
      interface: "PCIe 4.0",
      readSpeed: "7,450 MB/s",
      writeSpeed: "6,900 MB/s",
      formFactor: "M.2 2280",
    },
    price: 149.99,
    stock: 35,
    imageUrl: "https://via.placeholder.com/300x200?text=Samsung+990+Pro+1TB",
  },
  {
    category: "Storage",
    name: "WD Blue 2TB HDD",
    brand: "Western Digital",
    specs: {
      capacity: "2TB",
      type: "HDD",
      interface: "SATA III",
      rpm: "5400 RPM",
      cache: "256MB",
      formFactor: '3.5"',
    },
    price: 59.99,
    stock: 40,
    imageUrl: "https://via.placeholder.com/300x200?text=WD+Blue+2TB+HDD",
  },

  // PSU
  {
    category: "PSU",
    name: "MSI MAG A550BN",
    brand: "MSI",
    specs: {
      wattage: "550W",
      efficiency: "80+ Bronze",
      modular: "Non-modular",
      connectors: {
        cpu: "1x 8-pin",
        pcie: "2x 6+2-pin",
        sata: "6x SATA",
      },
    },
    price: 69.99,
    stock: 20,
    imageUrl: "https://via.placeholder.com/300x200?text=MSI+MAG+A550BN",
  },
  {
    category: "PSU",
    name: "Corsair RM750x",
    brand: "Corsair",
    specs: {
      wattage: "750W",
      efficiency: "80+ Gold",
      modular: "Fully Modular",
      connectors: {
        cpu: "2x 8-pin",
        pcie: "4x 6+2-pin",
        sata: "8x SATA",
      },
    },
    price: 129.99,
    stock: 15,
    imageUrl: "https://via.placeholder.com/300x200?text=Corsair+RM750x",
  },

  // Cases
  {
    category: "Case",
    name: "Ant Esports Elite 1100 Mid-Tower",
    brand: "Ant Esports",
    specs: {
      type: "Mid-Tower",
      motherboardSupport: "ATX, Micro-ATX, Mini-ITX",
      maxGpuLength: "320mm",
      maxCpuCoolerHeight: "155mm",
      frontPorts: "2x USB 3.0, 1x USB-C, Audio",
      fans: "3x 120mm RGB fans included",
    },
    price: 79.99,
    stock: 25,
    imageUrl: "https://via.placeholder.com/300x200?text=Ant+Esports+Elite+1100",
  },
  {
    category: "Case",
    name: "Fractal Design Core 1000",
    brand: "Fractal Design",
    specs: {
      type: "Micro-ATX",
      motherboardSupport: "Micro-ATX, Mini-ITX",
      maxGpuLength: "350mm",
      maxCpuCoolerHeight: "160mm",
      frontPorts: "2x USB 3.0, Audio",
      fans: "1x 120mm fan included",
    },
    price: 49.99,
    stock: 18,
    imageUrl: "https://via.placeholder.com/300x200?text=Fractal+Design+Core+1000",
  },
]

const seedUsers = [
  {
    name: "Admin User",
    email: "admin@myrigbuilder.com",
    password: "admin123",
    role: "admin",
  },
  {
    name: "John Doe",
    email: "john@example.com",
    password: "user123",
    role: "user",
  },
]

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/myrigbuilder")
    console.log("Connected to MongoDB")

    // Clear existing data
    await Component.deleteMany({})
    await User.deleteMany({})
    console.log("Cleared existing data")

    // Seed components
    await Component.insertMany(seedComponents)
    console.log(`Seeded ${seedComponents.length} components`)

    // Seed users
    await User.insertMany(seedUsers)
    console.log(`Seeded ${seedUsers.length} users`)

    console.log("Database seeded successfully!")
    console.log("Admin credentials: admin@myrigbuilder.com / admin123")
    console.log("User credentials: john@example.com / user123")

    process.exit(0)
  } catch (error) {
    console.error("Error seeding database:", error)
    process.exit(1)
  }
}

seedDatabase()
