"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { authService } from "@/lib/auth"

interface Component {
  id: number
  name: string
  type: string
  price: number
  brand: string
  specs: Record<string, any>
  image: string
}

export default function AdminPage() {
  const [components, setComponents] = useState<Component[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [newComponent, setNewComponent] = useState({
    type: "CPU",
    name: "",
    brand: "",
    price: 0,
    specs: {},
    image: "",
  })
  const router = useRouter()

  useEffect(() => {
    const currentUser = authService.getUser()
    if (!currentUser) {
      toast.error("Please login to access admin dashboard")
      router.push("/auth")
      return
    }
    if (currentUser.role !== "admin") {
      toast.error("Access denied. Admin privileges required.")
      router.push("/")
      return
    }
    setUser(currentUser)
    fetchComponents()
  }, [router])

  const fetchComponents = async () => {
    try {
      const response = await fetch("/api/components")
      if (response.ok) {
        const data = await response.json()
        setComponents(data)
      } else {
        toast.error("Failed to fetch components")
      }
    } catch (error) {
      console.error("Error fetching components:", error)
      toast.error("Error loading components")
    } finally {
      setLoading(false)
    }
  }

  const handleAddComponent = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = authService.getToken()
      const response = await fetch("/api/components", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newComponent),
      })

      if (response.ok) {
        const newComp = await response.json()
        setComponents([...components, newComp])
        toast.success("Component added successfully!")
        setShowAddForm(false)
        setNewComponent({
          type: "CPU",
          name: "",
          brand: "",
          price: 0,
          specs: {},
          image: "",
        })
      } else {
        toast.error("Failed to add component")
      }
    } catch (error) {
      console.error("Error adding component:", error)
      toast.error("Error adding component")
    }
  }

  const handleDeleteComponent = async (id: number) => {
    if (confirm("Are you sure you want to delete this component?")) {
      try {
        setComponents(components.filter((c) => c.id !== id))
        toast.success("Component deleted successfully!")
      } catch (error) {
        console.error("Error deleting component:", error)
        toast.error("Error deleting component")
      }
    }
  }

  const handleLogout = () => {
    authService.logout()
    toast.success("Logged out successfully")
    router.push("/")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold text-indigo-600">
              MyRigBuilder Admin
            </Link>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Admin: {user?.email}</span>
              <button
                onClick={handleLogout}
                className="bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700"
              >
                Logout
              </button>
              <Link href="/" className="text-gray-700 hover:text-indigo-600">
                Back to Site
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Component Management</h1>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            Add Component
          </button>
        </div>

        {/* Add Component Form */}
        {showAddForm && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Add New Component</h2>
            <form onSubmit={handleAddComponent} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={newComponent.type}
                  onChange={(e) => setNewComponent({ ...newComponent, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="CPU">CPU</option>
                  <option value="GPU">GPU</option>
                  <option value="RAM">RAM</option>
                  <option value="Storage">Storage</option>
                  <option value="Motherboard">Motherboard</option>
                  <option value="PSU">PSU</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={newComponent.name}
                  onChange={(e) => setNewComponent({ ...newComponent, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                <input
                  type="text"
                  value={newComponent.brand}
                  onChange={(e) => setNewComponent({ ...newComponent, brand: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={newComponent.price}
                  onChange={(e) => setNewComponent({ ...newComponent, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                <input
                  type="url"
                  value={newComponent.image}
                  onChange={(e) => setNewComponent({ ...newComponent, image: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div className="md:col-span-2 flex space-x-4">
                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
                  Add Component
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Components List */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Component
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {components.map((component) => (
                <tr key={component.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img
                        className="h-10 w-10 rounded-lg object-cover"
                        src={component.image || "/placeholder.svg"}
                        alt={component.name}
                      />
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{component.name}</div>
                        <div className="text-sm text-gray-500">{component.brand}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{component.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${component.price}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleDeleteComponent(component.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
