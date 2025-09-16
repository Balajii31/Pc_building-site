"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { authService } from "@/lib/auth"

interface Build {
  id: number
  buildName: string
  selectedComponents: Array<{
    category: string
    componentId: number
  }>
  totalPrice: number
  createdAt: string
}

export default function BuildsPage() {
  const [builds, setBuilds] = useState<Build[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const currentUser = authService.getUser()
    if (!currentUser) {
      toast.error("Please login to view your builds")
      router.push("/auth")
      return
    }
    setUser(currentUser)
    fetchBuilds()
  }, [router])

  const fetchBuilds = async () => {
    try {
      const token = authService.getToken()
      const response = await fetch("/api/builds", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setBuilds(data)
      } else {
        toast.error("Failed to fetch builds")
      }
    } catch (error) {
      console.error("Error fetching builds:", error)
      toast.error("Error loading builds")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    authService.logout()
    toast.success("Logged out successfully")
    router.push("/")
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
            <div className="flex space-x-4 items-center">
              <Link
                href="/configurator"
                className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Build PC
              </Link>
              {user && (
                <>
                  <span className="text-sm text-gray-600">Welcome, {user.email}</span>
                  <button
                    onClick={handleLogout}
                    className="bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Builds</h1>
          <Link href="/configurator" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
            Create New Build
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          </div>
        ) : builds.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No builds</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating your first PC build.</p>
            <div className="mt-6">
              <Link
                href="/configurator"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                Create Build
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {builds.map((build) => (
              <div key={build.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{build.buildName}</h3>
                  <span className="text-2xl font-bold text-indigo-600">${build.totalPrice.toFixed(2)}</span>
                </div>

                <div className="space-y-2 mb-4">
                  {build.selectedComponents.map((component, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span className="text-gray-600">{component.category}:</span>
                      <span className="text-gray-900">Component #{component.componentId}</span>
                    </div>
                  ))}
                </div>

                <div className="text-sm text-gray-500">Created: {new Date(build.createdAt).toLocaleDateString()}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
