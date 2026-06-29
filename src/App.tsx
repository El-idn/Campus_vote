import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient'
import { Toaster } from '@/components/ui/toaster'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'
import { ThemeProvider } from '@/components/shared/ThemeProvider'
import { ProtectedRoute, RoleRoute } from '@/components/auth/ProtectedRoute'
import { PublicLayout } from '@/layouts/PublicLayout'
import { StudentLayout } from '@/layouts/StudentLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import { Skeleton } from '@/components/ui/skeleton'

const LandingPage = lazy(() => import('@/pages/public/LandingPage'))
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/public/RegisterPage'))
const ExplorePage = lazy(() => import('@/pages/public/ExplorePage'))
const ElectionDetailsPage = lazy(() => import('@/pages/public/ElectionDetailsPage'))
const CandidateProfilePage = lazy(() => import('@/pages/public/CandidateProfilePage'))
const StudentDashboardPage = lazy(() => import('@/pages/student/StudentDashboardPage'))
const VotingPage = lazy(() => import('@/pages/student/VotingPage'))
const ResultsPage = lazy(() => import('@/pages/student/ResultsPage'))
const NotificationsPage = lazy(() => import('@/pages/student/NotificationsPage'))
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminElectionsPage = lazy(() => import('@/pages/admin/AdminElectionsPage'))
const AdminCandidatesPage = lazy(() => import('@/pages/admin/AdminCandidatesPage'))
const AdminAnalyticsPage = lazy(() => import('@/pages/admin/AdminAnalyticsPage'))

function PageLoader() {
  return (
    <div className="container mx-auto space-y-4 p-8">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-4 w-96" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route index element={<LandingPage />} />
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route path="explore" element={<ExplorePage />} />
                <Route path="elections/:id" element={<ElectionDetailsPage />} />
                <Route path="candidates/:id" element={<CandidateProfilePage />} />
              </Route>

              <Route
                element={
                  <ProtectedRoute>
                    <StudentLayout />
                  </ProtectedRoute>
                }
              >
                <Route
                  path="dashboard"
                  element={
                    <RoleRoute allowedRoles={['student', 'candidate']}>
                      <StudentDashboardPage />
                    </RoleRoute>
                  }
                />
                <Route
                  path="vote/:electionId"
                  element={
                    <RoleRoute allowedRoles={['student', 'candidate']}>
                      <VotingPage />
                    </RoleRoute>
                  }
                />
                <Route path="results/:electionId" element={<ResultsPage />} />
                <Route
                  path="notifications"
                  element={
                    <RoleRoute allowedRoles={['student', 'candidate']}>
                      <NotificationsPage />
                    </RoleRoute>
                  }
                />
              </Route>

              <Route
                path="admin"
                element={
                  <RoleRoute allowedRoles={['admin']}>
                    <AdminLayout />
                  </RoleRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="elections" element={<AdminElectionsPage />} />
                <Route path="elections/:id/candidates" element={<AdminCandidatesPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster />
      </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}
