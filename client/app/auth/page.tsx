"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import Link from "next/link"
import toast from "react-hot-toast"
import api from "@/lib/api"
import { setToken, isAuthenticated } from "@/lib/auth"
import Navbar from "@/components/Navbar"

interface LoginForm {
  email: string
  password: string
}

interface SignupForm {
  name: string
  email: string
  password: string
  confirmPassword: string
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  const loginForm = useForm<LoginForm>()
  const signupForm = useForm<SignupForm>()

  useEffect(() => {
    // Check if user is already authenticated
    if (isAuthenticated()) {
      router.push("/")
      return
    }

    // Check URL params for mode
    const mode = searchParams.get("mode")
    if (mode === "signup") {
      setIsLogin(false)
    }
  }, [router, searchParams])

  const handleLogin = async (data: LoginForm) => {
    setIsLoading(true)
    try {
      const response = await api.post("/auth/login", data)
      setToken(response.data.token)
      toast.success("Welcome back!")
      router.push("/")
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Login failed")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignup = async (data: SignupForm) => {
    if (data.password !== data.confirmPassword) {
      toast.error("Passwords do not match")
      return
    }

    setIsLoading(true)
    try {
      const response = await api.post("/auth/signup", {
        name: data.name,
        email: data.email,
        password: data.password,
      })
      setToken(response.data.token)
      toast.success("Account created successfully!")
      router.push("/")
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Signup failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-bold text-gray-900">
              {isLogin ? "Sign in to your account" : "Create your account"}
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              {isLogin ? (
                <>
                  Don't have an account?{" "}
                  <button
                    onClick={() => setIsLogin(false)}
                    className="font-medium text-primary-600 hover:text-primary-500"
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    onClick={() => setIsLogin(true)}
                    className="font-medium text-primary-600 hover:text-primary-500"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </div>

          <div className="card">
            {isLogin ? (
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email address
                  </label>
                  <input
                    {...loginForm.register("email", { required: "Email is required" })}
                    type="email"
                    className="input-field mt-1"
                    placeholder="Enter your email"
                  />
                  {loginForm.formState.errors.email && (
                    <p className="mt-1 text-sm text-red-600">{loginForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <input
                    {...loginForm.register("password", { required: "Password is required" })}
                    type="password"
                    className="input-field mt-1"
                    placeholder="Enter your password"
                  />
                  {loginForm.formState.errors.password && (
                    <p className="mt-1 text-sm text-red-600">{loginForm.formState.errors.password.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Signing in..." : "Sign in"}
                </button>
              </form>
            ) : (
              <form onSubmit={signupForm.handleSubmit(handleSignup)} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Full name
                  </label>
                  <input
                    {...signupForm.register("name", { required: "Name is required" })}
                    type="text"
                    className="input-field mt-1"
                    placeholder="Enter your full name"
                  />
                  {signupForm.formState.errors.name && (
                    <p className="mt-1 text-sm text-red-600">{signupForm.formState.errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email address
                  </label>
                  <input
                    {...signupForm.register("email", { required: "Email is required" })}
                    type="email"
                    className="input-field mt-1"
                    placeholder="Enter your email"
                  />
                  {signupForm.formState.errors.email && (
                    <p className="mt-1 text-sm text-red-600">{signupForm.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <input
                    {...signupForm.register("password", {
                      required: "Password is required",
                      minLength: { value: 6, message: "Password must be at least 6 characters" },
                    })}
                    type="password"
                    className="input-field mt-1"
                    placeholder="Enter your password"
                  />
                  {signupForm.formState.errors.password && (
                    <p className="mt-1 text-sm text-red-600">{signupForm.formState.errors.password.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm password
                  </label>
                  <input
                    {...signupForm.register("confirmPassword", { required: "Please confirm your password" })}
                    type="password"
                    className="input-field mt-1"
                    placeholder="Confirm your password"
                  />
                  {signupForm.formState.errors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{signupForm.formState.errors.confirmPassword.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Creating account..." : "Create account"}
                </button>
              </form>
            )}

            <div className="mt-6">
              <div className="text-center">
                <Link href="/" className="text-sm text-primary-600 hover:text-primary-500">
                  ← Back to home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
