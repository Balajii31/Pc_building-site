import Cookies from "js-cookie"
import { jwtDecode } from "jwt-decode"

interface User {
  id: string
  name: string
  email: string
  role: "user" | "admin"
}

export const getToken = (): string | null => {
  return Cookies.get("token") || null
}

export const setToken = (token: string): void => {
  Cookies.set("token", token, { expires: 7 })
}

export const removeToken = (): void => {
  Cookies.remove("token")
}

export const getCurrentUser = (): User | null => {
  const token = getToken()
  if (!token) return null

  try {
    const decoded = jwtDecode(token) as any
    return {
      id: decoded.userId,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
    }
  } catch {
    return null
  }
}

export const isAuthenticated = (): boolean => {
  return !!getToken()
}

export const isAdmin = (): boolean => {
  const user = getCurrentUser()
  return user?.role === "admin"
}
