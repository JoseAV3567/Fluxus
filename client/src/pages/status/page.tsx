"use client"

import { BaseLayout } from "@/components/layouts/base-layout"
import { useGetStatusQuery } from '@/services/base.services'

import { DataTable } from "./components-new/data-table"
import { columns } from "./components-new/columns"
import { DataTableFilters } from "./components-new/filters"
import { DataTablePagination } from "./components-new/pagination"

export default function TaskPage() {
  const { data: statusData } = useGetStatusQuery({})

  return (
    <BaseLayout 
      title="Gestión de Estatus" 
      description="Panel principal para la administración y control de los estatus registrados en el sistema."
    >
      <div className="md:hidden">
        <div className="flex items-center justify-center h-96 border rounded-lg bg-muted/20">
          <div className="text-center p-8">
            <h3 className="text-lg font-semibold mb-2">Panel de Administración</h3>
            <p className="text-muted-foreground">
              Por favor, acceda desde un equipo con mayor resolución de pantalla para visualizar la interfaz de gestión completa.
            </p>
          </div>
        </div>
      </div>

      <div className="hidden h-full flex-1 flex-col px-4 md:px-6 md:flex">
        <DataTable
          data={statusData?.data || []}
          columns={columns}
          FiltersComponent={DataTableFilters}
          PaginationComponent={DataTablePagination}
        />
      </div>
    </BaseLayout>
  )
}