import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import { ProtectedRoute, PublicRoute } from '@/api/autGuards'

// -*- Lazy loading para optimizar el bundle -*-
const SiteMonitorPage = lazy(() => import('@/pages/tools/monitor-site/page'))
const LoginPage = lazy(() => import('@/pages/login/sign-in/page'))
const UsersPage = lazy(() => import('@/pages/catalogue/users/page'))
const UsersPageAdd = lazy(() => import('@/pages/catalogue/users/pageAdd'))
const StatusPage = lazy(() => import('@/pages/catalogue/status/page'))
const StatusPageAdd = lazy(() => import('@/pages/catalogue/status/pageAdd'))
const ForgotPasswordPage = lazy(() => import('@/pages/login/forgot-password/page'))
const ForgotPasswordConfirmPage = lazy(() => import('@/pages/login/forgot-password/pageConfirm'))
const UnlockCodePage = lazy(() => import('@/pages/login/forgot-password/pageUnlockCode'))
const PermissionPage = lazy(() => import('@/pages/catalogue/permissions/page'))
const PermissionPageAdd = lazy(() => import('@/pages/catalogue/permissions/pageAdd'))
const RolesPage = lazy(() => import('@/pages/catalogue/roles/page'))
const RolesPageAdd = lazy(() => import('@/pages/catalogue/roles/pageAdd'))
const PositionPage = lazy(() => import('@/pages/catalogue/positions/page'))
const PositionPageAdd = lazy(() => import('@/pages/catalogue/positions/pageAdd'))
const DepartmentPage = lazy(() => import('@/pages/catalogue/departaments/page'))
const DepartmentPageAdd = lazy(() => import('@/pages/catalogue/departaments/pageAdd'))
const RosterPage = lazy(() => import('@/pages/catalogue/employee/page'))
const RosterPageAdd = lazy(() => import('@/pages/catalogue/employee/pageAdd'))
const AuditTrailPage = lazy(() => import('@/pages/tools/audittrail/page'))
const PageHome = lazy(() => import('@/pages/tools/home/page'))


export interface RouteConfig {
  path: string
  element: React.ReactNode
  children?: RouteConfig[]
}

export const routes: RouteConfig[] = [
  {
    path: "/",
    element: <Navigate to="/home" replace />
  },

  // -*- RUTAS PÚBLICAS -*-
  {
    path: "/",
    element: <PublicRoute />,
    children: [
      {
        path: "login",
        element: <LoginPage />
      },
      {
        path: "forgot-password",
        element: <ForgotPasswordPage />
      },
      {
        path: "forgot-password-confirm/:token",
        element: <ForgotPasswordConfirmPage />
      },
      {
        path: "unlock-account",
        element: <UnlockCodePage />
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
        element: <SiteMonitorPage />
      },
      {
        path: "home",
        element: <PageHome />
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
            element: <UsersPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <UsersPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <UsersPageAdd />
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
            element: <StatusPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <StatusPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <StatusPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "permissions-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <PermissionPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <PermissionPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <PermissionPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "roles-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <RolesPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <RolesPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <RolesPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "position-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <PositionPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <PositionPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <PositionPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "department-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <DepartmentPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <DepartmentPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <DepartmentPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "employee-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <RosterPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <RosterPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <RosterPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "audit-trail",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <AuditTrailPage />
          },

        ]
      },



    ]
  }

];