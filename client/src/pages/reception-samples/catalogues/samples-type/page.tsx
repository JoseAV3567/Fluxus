"use client"

import { useState } from "react"
import { BaseLayout } from "@/components/layouts/base-layout"
import { useGetSampleTypesQuery } from '@/services/sample-reception.services'

import { DataTable } from "@/components/data-table"
import { columns } from "./components/columns"
import { DataTableFilters } from "./components/filters"
import { DataTablePagination } from "@/components/pagination"

export default function CommercialNamePage() {

  const [filters, setFilters] = useState<{
    page: number;
    page_size: number;
    search: string;
    commercialName: string;
  }>({
    page: 1,
    page_size: 10,
    search: "",
    commercialName: ""
  })


  const { data: commercialNameData } = useGetSampleTypesQuery(filters, {
    refetchOnMountOrArgChange: true,
  })

  return (
    <BaseLayout
      title="Gestión de Tipos de Muestras"
      description="Panel principal para la administración y control de los tipos de muestras del sistema."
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

      {/* Vista de escritorio */}
      <div className="hidden h-full flex-1 flex-col px-4 md:px-6 md:flex space-y-4">
        <DataTable
          data={commercialNameData?.data || []}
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
          pagination={commercialNameData?.pagination}
          setFilter={setFilters}
          page_size={filters.page_size}
        />
      </div>
    </BaseLayout>
  )
}