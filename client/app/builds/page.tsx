"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import toast from "react-hot-toast"
import api from "@/lib/api"
import { isAuthenticated } from "@/lib/auth"
import Navbar from "@/components/Navbar"

interface Build {
  _id: string
  buildName: string
  totalPrice: number
  selectedComponents: Array<{
    category: string
    componentId: {
      name: string
      brand: string
      price: number
    }
  }>
  createdAt: string
}

export default function BuildsPage() {
  const [builds, setBuilds] = useState<Build[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/auth")
      return
    }

    fetchBuilds()
  }, [router])

  const fetchBuilds = async () => {
    try {
      const response = await api.get("/builds")
      setBuilds(response.data)
    } catch (error: any) {
      toast.error("Failed to load builds")
    } finally {
      setIsLoading(false)
    }
  }

  const deleteBuild = async (buildId: string) => {
    if (!confirm("Are you sure you want to delete this build?")) return

    try {
      await api.delete(`/builds/${buildId}`)
      setBuilds(builds.filter((build) => build._id !== buildId))
      toast.success("Build deleted successfully")
    } catch (error: any) {
      toast.error("Failed to delete build")
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your builds...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My PC Builds</h1>
          <Link href="/configurator" className="btn-primary">
            Create New Build
          </Link>
        </div>

        {builds.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No builds yet</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating your first PC build.</p>
            <div className="mt-6">
              <Link href="/configurator" className="btn-primary">
                Build Your First PC
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {builds.map((build) => (
              <div key={build._id} className="card">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{build.buildName}</h3>
                  <button onClick={() => deleteBuild(build._id)} className="text-red-600 hover:text-red-800">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>

                <div className="space-y-2 mb-4">
                  {build.selectedComponents.map((comp, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-600">{comp.category}:</span>
                      <span className="text-gray-900">
                        {comp.componentId.brand} {comp.componentId.name}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-primary-600">${build.totalPrice.toFixed(2)}</span>
                    <span className="text-sm text-gray-500">{new Date(build.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
