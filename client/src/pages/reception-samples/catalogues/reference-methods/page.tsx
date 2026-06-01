"use client"

import { useState } from "react"
import { BaseLayout } from "@/components/layouts/base-layout"
import { useGetReferenceMethodsQuery } from "@/services/sample-reception.services"

import { DataTable } from "@/components/data-table"
import { columns } from "./components/columns"
import { DataTableFilters } from "./components/filters"
import { DataTablePagination } from "@/components/pagination"

export default function ReferenceMethodPage() {
  const [filters, setFilters] = useState({
    page: 1,
    page_size: 10,
    search: "",
    pharmaceuticalForm: "",
  })

  const { data: referenceMethodsData, isLoading } =
    useGetReferenceMethodsQuery(filters, {
      refetchOnMountOrArgChange: true,
    })

  return (
    <BaseLayout
      title="Gestión de Metodos de Referencia"
      description="Panel principal para la administración y control de los métodos de referencia del sistema."
    >
      <div className="h-full w-full flex-1 flex-col px-2 md:px-6 flex space-y-4">
        <DataTable
          data={referenceMethodsData?.data || []}
          columns={columns}
          loading={isLoading}
          renderFilters={(table) => (
            <DataTableFilters
              table={table}
              setFilter={setFilters}
              currentSearch={filters.search}
            />
          )}
        />

        <DataTablePagination
          pagination={referenceMethodsData?.pagination}
          setFilter={setFilters}
          page_size={filters.page_size}
        />
      </div>
    </BaseLayout>
  )
}