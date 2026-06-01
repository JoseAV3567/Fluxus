"use client"

import { useState } from "react"
import { BaseLayout } from "@/components/layouts/base-layout"
import { useGetPharmaceuticalFormsQuery } from '@/services/sample-reception.services'

import { DataTable } from "@/components/data-table"
import { columns } from "./components/columns"
import { DataTableFilters } from "./components/filters"
import { DataTablePagination } from "@/components/pagination"

export default function PharmaceuticalFormPage() {
  // Filtros adaptados a Pharmaceutical Form (Forma Farmacéutica)
  const [filters, setFilters] = useState<{
    page: number;
    page_size: number;
    search: string;
    pharmaceuticalForm: string; // Cambiado a pharmaceuticalForm
  }>({
    page: 1,
    page_size: 10,
    search: "",
    pharmaceuticalForm: ""
  })

  // Hook de consulta para obtener la lista de Formas Farmacéuticas
  const { data: pharmaceuticalFormData } = useGetPharmaceuticalFormsQuery(filters, {
    refetchOnMountOrArgChange: true,
  })

  return (
    <BaseLayout
      title="Gestión de Formas Farmacéuticas"
      description="Panel principal para la administración y control de las formas farmacéuticas del sistema."
    >
      {/* Vista para dispositivos móviles (Restringida) */}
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
          data={pharmaceuticalFormData?.data || []}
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
          pagination={pharmaceuticalFormData?.pagination}
          setFilter={setFilters}
          page_size={filters.page_size}
        />
      </div>
    </BaseLayout>
  )
}