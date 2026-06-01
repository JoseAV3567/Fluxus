import { lazy } from 'react'
import { Navigate } from 'react-router-dom'
import { ProtectedRoute, PublicRoute } from '@/api/autGuards'

// -*- Lazy loading para optimizar el bundle -*-
const SiteMonitorPage = lazy(() => import('@/pages/tools/monitor-site/page'))
const LoginPage = lazy(() => import('@/pages/login/sign-in/page'))
const UsersPage = lazy(() => import('@/pages/catalogues-generic/users/page'))
const UsersPageAdd = lazy(() => import('@/pages/catalogues-generic/users/pageAdd'))
const StatusPage = lazy(() => import('@/pages/catalogues-generic/status/page'))
const StatusPageAdd = lazy(() => import('@/pages/catalogues-generic/status/pageAdd'))
const ForgotPasswordPage = lazy(() => import('@/pages/login/forgot-password/page'))
const ForgotPasswordConfirmPage = lazy(() => import('@/pages/login/forgot-password/pageConfirm'))
const UnlockCodePage = lazy(() => import('@/pages/login/forgot-password/pageUnlockCode'))
const PermissionPage = lazy(() => import('@/pages/catalogues-generic/permissions/page'))
const PermissionPageAdd = lazy(() => import('@/pages/catalogues-generic/permissions/pageAdd'))
const RolesPage = lazy(() => import('@/pages/catalogues-generic/roles/page'))
const RolesPageAdd = lazy(() => import('@/pages/catalogues-generic/roles/pageAdd'))
const PositionPage = lazy(() => import('@/pages/catalogues-generic/positions/page'))
const PositionPageAdd = lazy(() => import('@/pages/catalogues-generic/positions/pageAdd'))
const DepartmentPage = lazy(() => import('@/pages/catalogues-generic/departments/page'))
const DepartmentPageAdd = lazy(() => import('@/pages/catalogues-generic/departments/pageAdd'))
const RosterPage = lazy(() => import('@/pages/catalogues-generic/employee/page'))
const RosterPageAdd = lazy(() => import('@/pages/catalogues-generic/employee/pageAdd'))
const AuditTrailPage = lazy(() => import('@/pages/tools/audittrail/page'))
const PageHome = lazy(() => import('@/pages/home/page'))
const ClientsPage = lazy(() => import('@/pages/catalogues-generic/client/page'))
const ClientsPageAdd = lazy(() => import('@/pages/catalogues-generic/client/pageAdd'))
const SampleReceptionPage = lazy(() => import('@/pages/reception-samples/samples-reception-log/page'))
const SampleReceptionPageAdd = lazy(() => import('@/pages/reception-samples/samples-reception-log/pageAdd'))
const GenericNamesPage = lazy(() => import('@/pages/reception-samples/catalogues/generic-names/page'))
const GenericNamesPageAdd = lazy(() => import('@/pages/reception-samples/catalogues/generic-names/pageAdd'))
const CommercialNamesPage = lazy(() => import('@/pages/reception-samples/catalogues/commercial-names/page'))
const CommercialNamesPageAdd = lazy(() => import('@/pages/reception-samples/catalogues/commercial-names/pageAdd'))
const PharmaceuticalFormsPage = lazy(() => import('@/pages/reception-samples/catalogues/pharmaceutical-forms/page'))
const PharmaceuticalFormsPageAdd = lazy(() => import('@/pages/reception-samples/catalogues/pharmaceutical-forms/pageAdd'))
const SamplesTypePage = lazy(() => import('@/pages/reception-samples/catalogues/samples-type/page'))
const SamplesTypePageAdd = lazy(() => import('@/pages/reception-samples/catalogues/samples-type/pageAdd'))
const AreasPage = lazy(() => import('@/pages/reception-samples/catalogues/areas/page'))
const AreasPageAdd = lazy(() => import('@/pages/reception-samples/catalogues/areas/pageAdd'))
const CategoryPage = lazy(() => import('@/pages/reception-samples/catalogues/category/page'))
const CategoryPageAdd = lazy(() => import('@/pages/reception-samples/catalogues/category/pageAdd'))
const DeterminationsPage = lazy(() => import('@/pages/reception-samples/catalogues/determination/page'))
const DeterminationsPageAdd = lazy(() => import('@/pages/reception-samples/catalogues/determination/pageAdd'))
const ReferenceMethodsPage = lazy(() => import('@/pages/reception-samples/catalogues/reference-methods/page'))
const ReferenceMethodsPageAdd = lazy(() => import('@/pages/reception-samples/catalogues/reference-methods/pageAdd'))
const SpecificationsPage = lazy(() => import('@/pages/reception-samples/catalogues/specifications/page'))
const SpecificationsPageAdd = lazy(() => import('@/pages/reception-samples/catalogues/specifications/pageAdd'))
const TestPackagesPage = lazy(() => import('@/pages/test-packages/page'))
const TestPackagesPageAdd = lazy(() => import('@/pages/test-packages/pageAdd'))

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
      {
        path: "clients-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <ClientsPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <ClientsPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <ClientsPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "reception-samples",
        element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
        children: [
          {
            path: "add",
            element: <SampleReceptionPageAdd />
          },
          {
            path: "list",
            element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
            children: [
              {
                path: "",
                element: <SampleReceptionPage />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
            children: [
              {
                path: "",
                element: <SampleReceptionPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "catalogs/generic-names-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <GenericNamesPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <GenericNamesPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <GenericNamesPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "catalogs/commercial-names-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <CommercialNamesPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <CommercialNamesPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <CommercialNamesPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "catalogs/pharmaceutical-forms-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <PharmaceuticalFormsPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <PharmaceuticalFormsPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <PharmaceuticalFormsPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "catalogs/samples-type-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <SamplesTypePage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <SamplesTypePageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <SamplesTypePageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "catalogs/areas-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <AreasPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <AreasPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <AreasPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "catalogs/categories-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <CategoryPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <CategoryPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <CategoryPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "catalogs/determinations-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <DeterminationsPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <DeterminationsPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <DeterminationsPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "catalogs/reference-methods-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <ReferenceMethodsPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <ReferenceMethodsPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <ReferenceMethodsPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "catalogs/specifications-cat",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <SpecificationsPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <SpecificationsPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <SpecificationsPageAdd />
              }
            ]
          }
        ]
      },
      {
        path: "client-packages",
        element: <ProtectedRoute allowedPermissions={['LECTURA']} />,
        children: [
          {
            path: "",
            element: <TestPackagesPage />
          },
          {
            path: "add",
            element: <ProtectedRoute allowedPermissions={['AGREGAR']} />,
            children: [
              {
                path: "",
                element: <TestPackagesPageAdd />
              }
            ]
          },
          {
            path: "edit/:id",
            element: <ProtectedRoute allowedPermissions={['ESCRITURA']} />,
            children: [
              {
                path: "",
                element: <TestPackagesPageAdd />
              }
            ]
          }
        ]
      },




    ]
  }

];