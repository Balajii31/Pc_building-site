"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import api from "@/lib/api"
import { isAuthenticated } from "@/lib/auth"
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
}

interface SelectedComponent {
  category: string
  componentId: string
  component: Component
}

const CATEGORIES = ["CPU", "Motherboard", "RAM", "Storage", "PSU", "Case"]

export default function ConfiguratorPage() {
  const [currentStep, setCurrentStep] = useState(0)
  const [components, setComponents] = useState<Component[]>([])
  const [selectedComponents, setSelectedComponents] = useState<SelectedComponent[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [buildName, setBuildName] = useState("My Custom Build")
  const router = useRouter()

  const currentCategory = CATEGORIES[currentStep]
  const totalPrice = selectedComponents.reduce((sum, comp) => sum + comp.component.price, 0)

  useEffect(() => {
    if (currentStep < CATEGORIES.length) {
      fetchComponents(currentCategory)
    }
  }, [currentStep, currentCategory])

  const fetchComponents = async (category: string) => {
    setIsLoading(true)
    try {
      const response = await api.get(`/components?category=${category}`)
      setComponents(response.data)
    } catch (error: any) {
      toast.error("Failed to load components")
    } finally {
      setIsLoading(false)
    }
  }

  const selectComponent = (component: Component) => {
    const newSelection: SelectedComponent = {
      category: currentCategory,
      componentId: component._id,
      component,
    }

    // Remove any existing selection for this category
    const updatedSelections = selectedComponents.filter((comp) => comp.category !== currentCategory)
    updatedSelections.push(newSelection)

    setSelectedComponents(updatedSelections)

    // Move to next step
    if (currentStep < CATEGORIES.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const goToStep = (step: number) => {
    setCurrentStep(step)
  }

  const saveBuild = async () => {
    if (!isAuthenticated()) {
      toast.error("Please sign in to save your build")
      router.push("/auth")
      return
    }

    if (selectedComponents.length !== CATEGORIES.length) {
      toast.error("Please select all components before saving")
      return
    }

    setIsLoading(true)
    try {
      const buildData = {
        buildName,
        selectedComponents: selectedComponents.map((comp) => ({
          category: comp.category,
          componentId: comp.componentId,
        })),
        totalPrice,
      }

      await api.post("/builds", buildData)
      toast.success("Build saved successfully!")
      router.push("/builds")
    } catch (error: any) {
      toast.error("Failed to save build")
    } finally {
      setIsLoading(false)
    }
  }

  const getSelectedForCategory = (category: string) => {
    return selectedComponents.find((comp) => comp.category === category)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">PC Configurator</h1>

          {/* Progress Steps */}
          <div className="flex flex-wrap gap-2 mb-6">
            {CATEGORIES.map((category, index) => {
              const isCompleted = getSelectedForCategory(category)
              const isCurrent = index === currentStep

              return (
                <button
                  key={category}
                  onClick={() => goToStep(index)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isCompleted
                      ? "bg-green-100 text-green-800 border border-green-200"
                      : isCurrent
                        ? "bg-primary-100 text-primary-800 border border-primary-200"
                        : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                  }`}
                >
                  {index + 1}. {category}
                  {isCompleted && <span className="ml-2">✓</span>}
                </button>
              )
            })}
          </div>

          {/* Build Summary */}
          <div className="card mb-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Build Summary</h3>
              <div className="text-2xl font-bold text-primary-600">${totalPrice.toFixed(2)}</div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CATEGORIES.map((category) => {
                const selected = getSelectedForCategory(category)
                return (
                  <div key={category} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="font-medium text-gray-700">{category}:</span>
                    <span className="text-sm text-gray-600">
                      {selected ? (
                        <span className="text-green-600">
                          {selected.component.brand} {selected.component.name}
                        </span>
                      ) : (
                        "Not selected"
                      )}
                    </span>
                  </div>
                )
              })}
            </div>

            {selectedComponents.length === CATEGORIES.length && (
              <div className="mt-6 flex gap-4">
                <input
                  type="text"
                  value={buildName}
                  onChange={(e) => setBuildName(e.target.value)}
                  className="input-field flex-1"
                  placeholder="Build name"
                />
                <button onClick={saveBuild} disabled={isLoading} className="btn-primary disabled:opacity-50">
                  {isLoading ? "Saving..." : "Save Build"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Component Selection */}
        {currentStep < CATEGORIES.length && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Step {currentStep + 1}: Select {currentCategory}
            </h2>

            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                <span className="ml-3 text-gray-600">Loading components...</span>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {components.map((component) => (
                  <div
                    key={component._id}
                    className="card hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => selectComponent(component)}
                  >
                    <div className="aspect-video bg-gray-100 rounded-lg mb-4 overflow-hidden">
                      <img
                        src={component.imageUrl || "/placeholder.svg"}
                        alt={`${component.brand} ${component.name}`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-gray-900 text-sm">
                          {component.brand} {component.name}
                        </h3>
                        <span className="text-lg font-bold text-primary-600">${component.price}</span>
                      </div>

                      <div className="text-sm text-gray-600 space-y-1">
                        {Object.entries(component.specs)
                          .slice(0, 3)
                          .map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="capitalize">{key}:</span>
                              <span>{String(value)}</span>
                            </div>
                          ))}
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className={`text-sm ${component.stock > 0 ? "text-green-600" : "text-red-600"}`}>
                          {component.stock > 0 ? `${component.stock} in stock` : "Out of stock"}
                        </span>
                        <button
                          disabled={component.stock === 0}
                          className="btn-primary text-sm px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Select
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Completion Message */}
        {currentStep >= CATEGORIES.length && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Configuration Complete!</h2>
            <p className="text-gray-600 mb-6">
              Your PC build is ready. Review the components above and save your build.
            </p>
            <div className="flex justify-center gap-4">
              <button onClick={() => setCurrentStep(0)} className="btn-secondary">
                Review Components
              </button>
              {isAuthenticated() ? (
                <button onClick={saveBuild} disabled={isLoading} className="btn-primary disabled:opacity-50">
                  {isLoading ? "Saving..." : "Save Build"}
                </button>
              ) : (
                <button onClick={() => router.push("/auth")} className="btn-primary">
                  Sign In to Save
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
