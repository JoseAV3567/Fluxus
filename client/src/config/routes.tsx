import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import { ProtectedRoute, PublicRoute } from '@/api/autGuards'

// -*- Lazy loading para optimizar el bundle -*-
const SiteMonitor = lazy(() => import('@/pages/tools/monitor-site/page'))
const Login = lazy(() => import('@/pages/login/sign-in/page'))
const Users = lazy(() => import('@/pages/catalogue/users/page'))
const UsersAdd = lazy(() => import('@/pages/catalogue/users/pageAdd'))
const CatStatus = lazy(() => import('@/pages/catalogue/status/page'))
const StatusAdd = lazy(() => import('@/pages/catalogue/status/pageAdd'))
const ForgotPassword = lazy(() => import('@/pages/login/forgot-password/page'))
const ForgotPasswordConfirm = lazy(() => import('@/pages/login/forgot-password/pageConfirm'))
const UnlockCode = lazy(() => import('@/pages/login/forgot-password/pageUnlockCode'))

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

  // -*- RUTAS PÚBLICAS -*-
  {
    path: "/",
    element: <PublicRoute />,
    children: [
      {
        path: "login",
        element: <Login />
      },
      {
        path: "forgot-password",
        element: <ForgotPassword />
      },
      {
        path: "forgot-password-confirm/:token",
        element: <ForgotPasswordConfirm />
      },
      {
        path: "unlock-account",
        element: <UnlockCode />
      },
    ]
  },

  // -*- RUTAS PROTEGIDAS (BÁSICAS) -*-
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

  // -*- RUTAS PROTEGIDAS (CON ROLES Y PERMISOS) -*-
  {
    path: "/",
    element: <ProtectedRoute allowedRoles={['ADMINISTRADOR', 'SUPER_ADMIN']} />,
    children: [
      // -*- CATÁLOGO DE USUARIOS -*-
      {
        path: "users-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <Users />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <UsersAdd />
              }
            ]
          },
          {
            path: "edit/:id",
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

      // -*- CATÁLOGO DE ESTATUS -*-
      {
        path: "status-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <CatStatus />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <StatusAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <StatusAdd />
              }
            ]
          }
        ]
      },
    ]
  }
];