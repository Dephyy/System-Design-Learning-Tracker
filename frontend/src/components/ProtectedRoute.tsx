import { Navigate, useLocation } from 'react-router-dom'

import { hasAccessToken } from '../api/client'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation()

  if (!hasAccessToken()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}
