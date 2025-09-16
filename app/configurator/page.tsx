"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import toast from "react-hot-toast"

interface Component {
  id: number
  name: string
  type: string
  price: number
  brand: string
  specs: Record<string, any>
  image: string
}

interface SelectedComponents {
  [key: string]: Component | null
}

const categories = ["CPU", "GPU", "RAM", "Storage", "Motherboard", "PSU"]

export default function ConfiguratorPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [components, setComponents] = useState<Component[]>([])
  const [selectedComponents, setSelectedComponents] = useState<SelectedComponents>({})
  const [totalPrice, setTotalPrice] = useState(0)
  const [loading, setLoading] = useState(false)

  const currentCategory = categories[currentStep]

  useEffect(() => {
    fetchComponents(currentCategory)
  }, [currentCategory])

  useEffect(() => {
    const total = Object.values(selectedComponents).reduce((sum, component) => {
      return sum + (component?.price || 0)
    }, 0)
    setTotalPrice(total)
  }, [selectedComponents])

  const fetchComponents = async (category: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/components?type=${category}`)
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

  const selectComponent = (component: Component) => {
    setSelectedComponents((prev) => ({
      ...prev,
      [currentCategory]: component,
    }))
  }

  const nextStep = () => {
    if (currentStep < categories.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const saveBuild = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        toast.error("Please login to save builds")
        return
      }

      const buildData = {
        buildName: `My Build ${new Date().toLocaleDateString()}`,
        selectedComponents: Object.entries(selectedComponents)
          .map(([category, component]) => ({
            category,
            componentId: component?.id,
          }))
          .filter((item) => item.componentId),
        totalPrice,
      }

      const response = await fetch("/api/builds", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(buildData),
      })

      if (response.ok) {
        toast.success("Build saved successfully!")
      } else {
        toast.error("Failed to save build")
      }
    } catch (error) {
      console.error("Error saving build:", error)
      toast.error("Error saving build")
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold text-indigo-600">
              MyRigBuilder
            </Link>
            <div className="text-lg font-semibold text-gray-900">Total: ${totalPrice.toFixed(2)}</div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {categories.map((category, index) => (
              <div key={category} className={`flex items-center ${index < categories.length - 1 ? "flex-1" : ""}`}>
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index <= currentStep ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {index + 1}
                </div>
                <span className="ml-2 text-sm font-medium text-gray-900">{category}</span>
                {index < categories.length - 1 && (
                  <div className={`flex-1 h-1 mx-4 ${index < currentStep ? "bg-indigo-600" : "bg-gray-200"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Current Step */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Select {currentCategory}</h2>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {components.map((component) => (
                <div
                  key={component.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedComponents[currentCategory]?.id === component.id
                      ? "border-indigo-600 bg-indigo-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => selectComponent(component)}
                >
                  <img
                    src={component.image || "/placeholder.svg"}
                    alt={component.name}
                    className="w-full h-32 object-cover rounded mb-4"
                  />
                  <h3 className="font-semibold text-gray-900 mb-1">{component.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{component.brand}</p>
                  <div className="text-lg font-bold text-indigo-600 mb-2">${component.price}</div>
                  <div className="text-xs text-gray-500">
                    {Object.entries(component.specs)
                      .slice(0, 2)
                      .map(([key, value]) => (
                        <div key={key}>
                          {key}: {value}
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-400"
          >
            Previous
          </button>

          <div className="flex space-x-4">
            {currentStep === categories.length - 1 ? (
              <button onClick={saveBuild} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                Save Build
              </button>
            ) : (
              <button
                onClick={nextStep}
                disabled={!selectedComponents[currentCategory]}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-700"
              >
                Next
              </button>
            )}
          </div>
        </div>

        {/* Selected Components Summary */}
        {Object.keys(selectedComponents).length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Selected Components</h3>
            <div className="space-y-2">
              {Object.entries(selectedComponents).map(
                ([category, component]) =>
                  component && (
                    <div key={category} className="flex justify-between items-center">
                      <span className="text-gray-600">{category}:</span>
                      <span className="font-medium">
                        {component.name} - ${component.price}
                      </span>
                    </div>
                  ),
              )}
              <div className="border-t pt-2 mt-4">
                <div className="flex justify-between items-center font-bold text-lg">
                  <span>Total:</span>
                  <span className="text-indigo-600">${totalPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
