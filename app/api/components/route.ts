import { type NextRequest, NextResponse } from "next/server"

// Mock component data
const components = [
  {
    id: 1,
    name: "Intel Core i9-13900K",
    type: "CPU",
    price: 589.99,
    brand: "Intel",
    specs: {
      cores: 24,
      threads: 32,
      baseClock: "3.0 GHz",
      boostClock: "5.8 GHz",
    },
    image: "/intel-cpu.jpg",
  },
  {
    id: 2,
    name: "AMD Ryzen 9 7950X",
    type: "CPU",
    price: 699.99,
    brand: "AMD",
    specs: {
      cores: 16,
      threads: 32,
      baseClock: "4.5 GHz",
      boostClock: "5.7 GHz",
    },
    image: "/amd-cpu.jpg",
  },
  {
    id: 3,
    name: "NVIDIA RTX 4090",
    type: "GPU",
    price: 1599.99,
    brand: "NVIDIA",
    specs: {
      memory: "24GB GDDR6X",
      baseClock: "2230 MHz",
      boostClock: "2520 MHz",
    },
    image: "/nvidia-rtx-4090-graphics-card.jpg",
  },
  {
    id: 4,
    name: "AMD RX 7900 XTX",
    type: "GPU",
    price: 999.99,
    brand: "AMD",
    specs: {
      memory: "24GB GDDR6",
      baseClock: "1855 MHz",
      boostClock: "2500 MHz",
    },
    image: "/amd-rx-7900-xtx-graphics-card.jpg",
  },
  {
    id: 5,
    name: "Corsair Vengeance DDR5-5600 32GB",
    type: "RAM",
    price: 179.99,
    brand: "Corsair",
    specs: {
      capacity: "32GB",
      speed: "DDR5-5600",
      latency: "CL36",
    },
    image: "/corsair-ddr5-ram-memory.jpg",
  },
  {
    id: 6,
    name: "Samsung 980 PRO 2TB",
    type: "Storage",
    price: 199.99,
    brand: "Samsung",
    specs: {
      capacity: "2TB",
      interface: "NVMe PCIe 4.0",
      readSpeed: "7000 MB/s",
    },
    image: "/samsung-nvme-ssd-storage.jpg",
  },
  {
    id: 7,
    name: "ASUS ROG Strix Z790-E",
    type: "Motherboard",
    price: 449.99,
    brand: "ASUS",
    specs: {
      socket: "LGA1700",
      chipset: "Z790",
      formFactor: "ATX",
    },
    image: "/asus-motherboard.jpg",
  },
  {
    id: 8,
    name: "Corsair RM850x",
    type: "PSU",
    price: 149.99,
    brand: "Corsair",
    specs: {
      wattage: "850W",
      efficiency: "80+ Gold",
      modular: "Fully Modular",
    },
    image: "/corsair-power-supply-unit.jpg",
  },
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const type = searchParams.get("type")

  let filteredComponents = components
  if (type) {
    filteredComponents = components.filter((c) => c.type.toLowerCase() === type.toLowerCase())
  }

  return NextResponse.json(filteredComponents)
}

export async function POST(request: NextRequest) {
  try {
    const component = await request.json()
    const newComponent = {
      id: Date.now(),
      ...component,
    }

    // In a real app, save to database
    components.push(newComponent)

    return NextResponse.json(newComponent, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
