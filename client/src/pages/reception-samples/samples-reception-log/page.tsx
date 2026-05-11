"use client"

import { useState } from "react"
import { BaseLayout } from "@/components/layouts/base-layout"

// Asegúrate de importar el hook desde la ruta correcta donde guardaste tu ApiSlice
import { useGetSampleReceptionsQuery } from '@/services/sample-reception.services'

import { DataTable } from "@/components/data-table"
import { columns } from "./components/columns"
import { DataTableFilters } from "./components/filters"
import { DataTablePagination } from "@/components/pagination"

export default function SampleReceptionPage() {

  const [filters, setFilters] = useState<{
    page: number;
    page_size: number;
    search: string;
  }>({
    page: 1,
    page_size: 10,
    search: "",
  })

  const { data: sampleReceptionsData } = useGetSampleReceptionsQuery(filters, {
    refetchOnMountOrArgChange: true,
  })

  return (
    <BaseLayout
      title="Registro de Recepción de Muestras"
      description="Panel principal para la administración y control de los registros de recepción de muestras en el sistema."
    >
      {/* Vista para dispositivos móviles (Restringida) */}
      <div className="md:hidden">
        <div className="flex items-center justify-center h-96 border rounded-lg bg-muted/20">
          <div className="text-center p-8">
            <h3 className="text-lg font-semibold mb-2">Panel de Recepción de Muestras</h3>
            <p className="text-muted-foreground">
              Por favor, acceda desde un equipo con mayor resolución de pantalla para visualizar la interfaz de gestión completa.
            </p>
          </div>
        </div>
      </div>

      {/* Vista de escritorio */}
      <div className="hidden h-full flex-1 flex-col px-4 md:px-6 md:flex space-y-4">
        <DataTable
          data={sampleReceptionsData?.data || []}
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
          pagination={sampleReceptionsData?.pagination}
          setFilter={setFilters}
          page_size={filters.page_size}
        />
      </div>
    </BaseLayout>
  )
}