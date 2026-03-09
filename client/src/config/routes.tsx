import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import { ProtectedRoute, PublicRoute } from '@/api/autGuards'

// Lazy loading para optimizar el bundle
const SiteMonitor = lazy(() => import('@/pages/monitor-site/page'))
const Login = lazy(() => import('@/pages/sign-in/page'))
const Users = lazy(() => import('@/pages/users/page'))
const UsersAdd = lazy(() => import('@/pages/users/pageAdd'))
const Catalogos = lazy(() => import('@/pages/tasks/page'))
const ForgotPassword = lazy(() => import('@/pages/forgot-password/page'))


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
    element: <PublicRoute />,
    children: [
      {
        path: "forgot-password",
        element: <ForgotPassword />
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
    element: <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'SUPER_ADMIN']} />,
    children: [
      // ... dentro de routes
      {
        path: "users-cat", // Padre principal
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "", // Esto carga en /users-cat
            element: <Users />
          },
          {
            path: "add", // Esto carga en /users-cat/add (se suma al padre)
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "", // Ya no repitas "users-cat/add" aquí
                element: <UsersAdd />
              }
            ]
          },
          {
            path: "edit/:id", // Esto carga en /users-cat/edit/:id
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <UsersAdd />
              }
            ]
          }
        ]
      },

    ]
  }
];