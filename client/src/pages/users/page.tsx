import * as React from "react"
import { type ColumnFiltersState } from "@tanstack/react-table"
import { BaseLayout } from "@/components/layouts/base-layout"
import { DataTable } from "./components/data-table"
import { useSelector } from "react-redux"
import { selectCurrentPermissions } from "@/app/states/auth"

import {
  useGetUsersQuery,
  useResetDefaultPasswordMutation,
  useRestorePasswordHistoryMutation,
  useGetPermissionsSelectQuery,
  useGetRolesSelectQuery
} from '@/services/users.services'

import { useGetStatusSelectQuery } from '@/services/base.services'
import { showSuccessAlert, showErrorAlert, showConfirmAlert } from "@/components/ui/alerts"

export default function UsersPage() {
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 })
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [globalFilter, setGlobalFilter] = React.useState("")

  // 💡 OBTENEMOS LOS PERMISOS DEL USUARIO LOGUEADO
  const userPermissions = useSelector(selectCurrentPermissions) || []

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

  const { data, isLoading, refetch } = useGetUsersQuery(queryParams, {
    refetchOnMountOrArgChange: true,
  })

  // 💡 MUTACIONES DE CONTRASEÑA
  const [resetDefault] = useResetDefaultPasswordMutation()
  const [restoreHistory] = useRestorePasswordHistoryMutation()

  const handleResetPassword = async (id: number) => {
    const confirm = await showConfirmAlert(
      "¿Resetear Contraseña?",
      "¿Estás seguro de que quieres resetear la contraseña a su valor por defecto?"
    )

    if (confirm.isConfirmed) {
      try {
        const res = await resetDefault(id).unwrap()
        await showSuccessAlert(
          "¡Contraseña Reseteada!",
          `La nueva clave es: ${res.new_password}`
        )
        refetch()
      } catch (error) {
        console.error("Error al resetear la clave:", error)
        await showErrorAlert("Oops...", "Ocurrió un error al resetear la contraseña.")
      }
    }
  }

  const handleRestoreHistory = async (userId: number, historyId: number) => {
    const confirm = await showConfirmAlert(
      "¿Restaurar Versión Anterior?",
      "¿Seguro que deseas restaurar esta versión de la contraseña? La clave actual se guardará en el historial."
    )

    if (confirm.isConfirmed) {
      try {
        await restoreHistory({ userId, historyId }).unwrap()
        await showSuccessAlert("¡Restaurada!", "La contraseña ha sido restaurada con éxito.")
        refetch()
      } catch (error) {
        console.error("Error al restaurar historial:", error)
        await showErrorAlert("Oops...", "Ocurrió un error al restaurar la contraseña.")
      }
    }
  }

  const { data: permissionsData } = useGetPermissionsSelectQuery({})
  const { data: rolesData } = useGetRolesSelectQuery({})
  const { data: statusData } = useGetStatusSelectQuery({})

  const users = data?.data || []
  const pageCount = data?.pagination?.end_page || -1

  return (
    <BaseLayout title="Usuarios" description="Catálogo de usuarios en donde se pueden realizar las actividades principales">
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
            onResetPassword={handleResetPassword}
            onRestoreHistory={handleRestoreHistory}
            userPermissions={userPermissions} 
          />
        </div>
      </div>
    </BaseLayout>
  )
}