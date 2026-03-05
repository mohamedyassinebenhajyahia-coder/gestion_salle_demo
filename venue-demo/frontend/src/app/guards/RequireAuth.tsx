import { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { authStore } from '../stores/authStore'

export default function RequireAuth({ children }: { children: ReactNode }) {
  if (!authStore.isLoggedIn()) return <Navigate to="/login" replace />
  return <>{children}</>
}
