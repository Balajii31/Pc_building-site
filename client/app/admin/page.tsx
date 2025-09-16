"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import api from "@/lib/api"
import { isAuthenticated, isAdmin } from "@/lib/auth"
import Navbar from "@/components/Navbar"

interface Component {
  _id: string
  category: string
  name: string
  brand: string
  specs: any
  price: number
  stock: number
  imageUrl: string
  isActive: boolean
}

interface Build {
  _id: string
  buildName: string
  totalPrice: number
  userId: {
    name: string
    email: string
  }
  selectedComponents: Array<{
    category: string
    componentId: {
      name: string
      brand: string
    }
  }>
  createdAt: string
}

const CATEGORIES = ["CPU", "Motherboard", "RAM", "Storage", "PSU", "Case"]

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<"components" | "builds">("components")
  const [components, setComponents] = useState<Component[]>([])
  const [builds, setBuilds] = useState<Build[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingComponent, setEditingComponent] = useState<Component | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push("/")
      return
    }

    if (activeTab === "components") {
      fetchComponents()
    } else {
      fetchBuilds()
    }
  }, [activeTab, router])

  const fetchComponents = async () => {
    setIsLoading(true)
    try {
      const response = await api.get("/components")
      setComponents(response.data)
    } catch (error: any) {
      toast.error("Failed to load components")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchBuilds = async () => {
    setIsLoading(true)
    try {
      const response = await api.get("/builds/admin/all")
      setBuilds(response.data)
    } catch (error: any) {
      toast.error("Failed to load builds")
    } finally {
      setIsLoading(false)
    }
  }

  const deleteComponent = async (componentId: string) => {
    if (!confirm("Are you sure you want to delete this component?")) return

    try {
      await api.delete(`/components/${componentId}`)
      setComponents(components.filter((comp) => comp._id !== componentId))
      toast.success("Component deleted successfully")
    } catch (error: any) {
      toast.error("Failed to delete component")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Admin Dashboard</h1>

          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab("components")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "components"
                    ? "border-primary-500 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Components
              </button>
              <button
                onClick={() => setActiveTab("builds")}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === "builds"
                    ? "border-primary-500 text-primary-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                User Builds
              </button>
            </nav>
          </div>
        </div>

        {/* Components Tab */}
        {activeTab === "components" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Manage Components</h2>
              <button onClick={() => setShowAddForm(true)} className="btn-primary">
                Add Component
              </button>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <span className="ml-3 text-gray-600">Loading components...</span>
              </div>
            ) : (
              <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                  {components.map((component) => (
                    <li key={component._id} className="px-6 py-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <img
                            src={component.imageUrl || "/placeholder.svg"}
                            alt={component.name}
                            className="w-16 h-16 object-cover rounded-lg mr-4"
                          />
                          <div>
                            <h3 className="text-lg font-medium text-gray-900">
                              {component.brand} {component.name}
                            </h3>
                            <p className="text-sm text-gray-500">
                              {component.category} • ${component.price} • Stock: {component.stock}
                            </p>
                            <div className="flex items-center mt-1">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  component.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                }`}
                              >
                                {component.isActive ? "Active" : "Inactive"}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setEditingComponent(component)}
                            className="text-primary-600 hover:text-primary-800 font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteComponent(component._id)}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Builds Tab */}
        {activeTab === "builds" && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">User Builds</h2>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <span className="ml-3 text-gray-600">Loading builds...</span>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {builds.map((build) => (
                  <div key={build._id} className="card">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{build.buildName}</h3>
                      <span className="text-lg font-bold text-primary-600">${build.totalPrice.toFixed(2)}</span>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="text-sm text-gray-600">
                        <strong>User:</strong> {build.userId.name} ({build.userId.email})
                      </div>
                      <div className="text-sm text-gray-600">
                        <strong>Created:</strong> {new Date(build.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-medium text-gray-900 text-sm">Components:</h4>
                      {build.selectedComponents.map((comp, index) => (
                        <div key={index} className="text-xs text-gray-600">
                          <strong>{comp.category}:</strong> {comp.componentId.brand} {comp.componentId.name}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add/Edit Component Modal */}
        {(showAddForm || editingComponent) && (
          <ComponentModal
            component={editingComponent}
            onClose={() => {
              setShowAddForm(false)
              setEditingComponent(null)
            }}
            onSave={() => {
              fetchComponents()
              setShowAddForm(false)
              setEditingComponent(null)
            }}
          />
        )}
      </div>
    </div>
  )
}

// Component Modal for Add/Edit
interface ComponentModalProps {
  component: Component | null
  onClose: () => void
  onSave: () => void
}

function ComponentModal({ component, onClose, onSave }: ComponentModalProps) {
  const [formData, setFormData] = useState({
    category: component?.category || "CPU",
    name: component?.name || "",
    brand: component?.brand || "",
    price: component?.price || 0,
    stock: component?.stock || 0,
    imageUrl: component?.imageUrl || "",
    specs: component?.specs || {},
  })
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (component) {
        // Update existing component
        await api.put(`/components/${component._id}`, formData)
        toast.success("Component updated successfully")
      } else {
        // Create new component
        await api.post("/components", formData)
        toast.success("Component created successfully")
      }
      onSave()
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save component")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {component ? "Edit Component" : "Add New Component"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input-field mt-1"
                required
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field mt-1"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Brand</label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="input-field mt-1"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: Number.parseFloat(e.target.value) })}
                  className="input-field mt-1"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Stock</label>
                <input
                  type="number"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: Number.parseInt(e.target.value) })}
                  className="input-field mt-1"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Image URL</label>
              <input
                type="url"
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className="input-field mt-1"
                required
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={isLoading} className="btn-primary disabled:opacity-50">
                {isLoading ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
