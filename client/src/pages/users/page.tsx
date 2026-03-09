import * as React from "react"
import { type ColumnFiltersState } from "@tanstack/react-table"
import { BaseLayout } from "@/components/layouts/base-layout"
import { DataTable } from "./components/data-table"
import {
  useGetUsersQuery,
  useGetPermissionsSelectQuery,
  useGetRolesSelectQuery
} from '@/services/users.services'
import { useGetStatusSelectQuery } from '@/services/base.services'

export default function UsersPage() {
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  console.log(columnFilters)

  const [globalFilter, setGlobalFilter] = React.useState("")

  const queryParams = React.useMemo(() => {
    const params: Record<string, any> = {
      page: pagination.pageIndex + 1,
      page_size: pagination.pageSize,
    }
    if (globalFilter) {
      params.search = globalFilter
    }

    columnFilters.forEach((filter) => {
      const values = filter.value as (string | number)[]

      if (values && values.length > 0) {
        if (filter.id === "roles") params.roles__name = values.join(",")
        if (filter.id === "permissions") params.roles__permisos__nombre = values.join(",")
        if (filter.id === "status_name") params.estatus__name = values.join(",")
      }
    })

    return params
  }, [pagination, columnFilters, globalFilter])

  // ACTUALIZACIÓN AQUÍ: Extraemos 'refetch' y forzamos la recarga al volver a esta vista
  const { data, isLoading, refetch } = useGetUsersQuery(queryParams, {
    refetchOnMountOrArgChange: true, // Ignora la caché si vuelves de editar/crear
  })
  
  console.log(queryParams)

  const { data: permissionsData } = useGetPermissionsSelectQuery({})
  const { data: rolesData } = useGetRolesSelectQuery({})
  const { data: statusData } = useGetStatusSelectQuery({})

  const users = data?.data || []
  const pageCount = data?.pagination?.end_page || -1

  // Función de ejemplo por si tienes un botón de eliminar en la tabla
  const handleDeleteSuccess = () => {
    refetch() // Recarga la tabla manualmente después de cualquier acción interna
  }

  return (
    <BaseLayout title="Users" description="Manage your users and their permissions">
      <div className="flex flex-col gap-4">
        <div className="@container/main px-4 lg:px-6 mt-8 lg:mt-2">
          <DataTable
            users={users}
            pageCount={pageCount}
            pagination={pagination}
            onPaginationChange={setPagination}
            isLoading={isLoading}
            columnFilters={columnFilters}
            onColumnFiltersChange={setColumnFilters}
            globalFilter={globalFilter}
            onGlobalFilterChange={setGlobalFilter}
            roleOptions={rolesData || []}
            permissionOptions={permissionsData || []}
            statusOptions={statusData || []}
            // Si tu DataTable o columnas necesitan disparar la recarga (ej. al borrar), 
            // puedes pasarles la función de recarga:
            // onActionSuccess={refetch} 
          />
        </div>
      </div>
    </BaseLayout>
  )
}