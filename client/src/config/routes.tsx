import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import { ProtectedRoute, PublicRoute } from '@/api/autGuards'

// Lazy loading para optimizar el bundle
const SiteMonitor = lazy(() => import('@/pages/monitor-site/page'))
const Login = lazy(() => import('@/pages/sign-in/page'))
const Users = lazy(() => import('@/pages/users/page'))
const Catalogos = lazy(() => import('@/pages/tasks/page'))

export interface RouteConfig {
  path: string
  element: React.ReactNode
  children?: RouteConfig[]
}

export const routes: RouteConfig[] = [
  {
    path: "/",
    element: <Navigate to="/site-monitor" replace />
  },
  {
    path: "/",
    element: <PublicRoute />,
    children: [
      {
        path: "login",
        element: <Login />
      },
    ]
  },

  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      {
        path: "site-monitor",
        element: <SiteMonitor />
      },
    ]
  },

  {
    path: "/",
    element: <ProtectedRoute allowedRoles={['ADMIN', 'SUPER_ADMIN']} />,
    children: [
      {
        path: "users-cat",
        element: <Users />
      },
      {
        path: "cat-status",
        element: <Catalogos />
      },
    ]
  }
];