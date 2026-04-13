import { Navigate, Route, Routes } from 'react-router-dom'

import { hasAccessToken } from './api/client'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Dashboard } from './pages/Dashboard'
import { KnowledgeBasePage } from './pages/KnowledgeBasePage'
import { Login } from './pages/Login'
import { PracticePage } from './pages/PracticePage'
import { Register } from './pages/Register'
import { StudyLogsPage } from './pages/StudyLogsPage'
import { StudyPlanPage } from './pages/StudyPlanPage'
import { TopicDetailPage } from './pages/TopicDetailPage'
import { TopicsPage } from './pages/TopicsPage'

function PublicOnly({ children }: { children: React.ReactNode }) {
  if (hasAccessToken()) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnly>
            <Login />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <Register />
          </PublicOnly>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="topics" element={<TopicsPage />} />
        <Route path="topics/:topicId" element={<TopicDetailPage />} />
        <Route path="study" element={<StudyLogsPage />} />
        <Route path="practice" element={<PracticePage />} />
        <Route path="knowledge" element={<KnowledgeBasePage />} />
        <Route path="study-plan" element={<StudyPlanPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
