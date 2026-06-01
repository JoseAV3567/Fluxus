"use client"

import { useState } from "react"
import { BaseLayout } from "@/components/layouts/base-layout"

// 1. Actualizamos el import al servicio correspondiente
import { useGetDepartmentQuery } from '@/services/department.services'

import { DataTable } from "@/components/data-table"
import { columns } from "./components/columns"
import { DataTableFilters } from "./components/filters"
import { DataTablePagination } from "@/components/pagination"

// 2. Renombramos el componente
export default function DepartmentPage() {

  const [filters, setFilters] = useState<{
    page: number;
    page_size: number;
    search: string;
    status__name: string; // Corregido: antes decía permission__name
  }>({
    page: 1,
    page_size: 10,
    search: "",
    status__name: ""
  })

  // 3. Cambiamos el hook y el nombre de la variable de respuesta
  const { data: departmentData } = useGetDepartmentQuery(filters, {
    refetchOnMountOrArgChange: true,
  })

  return (
    <BaseLayout
      title="Gestión de Departamentos"
      description="Panel principal para la administración y control de los departamentos registrados en el sistema."
    >
      {/* Vista para dispositivos móviles (Restringida) */}
      <div className="md:hidden">
        <div className="flex items-center justify-center h-96 border rounded-lg bg-muted/20">
          <div className="text-center p-8">
            <h3 className="text-lg font-semibold mb-2">Panel de Administración de Departamentos</h3>
            <p className="text-muted-foreground">
              Por favor, acceda desde un equipo con mayor resolución de pantalla para visualizar la interfaz de gestión completa.
            </p>
          </div>
        </div>
      </div>

      {/* Vista de escritorio */}
      <div className="hidden h-full flex-1 flex-col px-4 md:px-6 md:flex space-y-4">
        <DataTable
          data={departmentData?.data || []}
          columns={columns}
          renderFilters={(table) => (
            <DataTableFilters
              table={table}
              setFilter={setFilters}
              currentSearch={filters.search}
            />
          )}
        />

        <DataTablePagination
          pagination={departmentData?.pagination}
          setFilter={setFilters}
          page_size={filters.page_size}
        />
      </div>
    </BaseLayout>
  )
}