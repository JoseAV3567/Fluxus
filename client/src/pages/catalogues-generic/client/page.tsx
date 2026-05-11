"use client"

import { useState } from "react"
import { BaseLayout } from "@/components/layouts/base-layout"
import { useGetClientQuery } from '@/services/client.services' // Ajusta la ruta a donde exportas tus hooks

import { DataTable } from "@/components/data-table"
import { columns } from "./components/columns"
import { DataTableFilters } from "./components/filters"
import { DataTablePagination } from "@/components/pagination"

export default function ClientsPage() {
    const [filters, setFilters] = useState<{
        page: number;
        page_size: number;
        search: string;
        status__name: string;
    }>({
        page: 1,
        page_size: 10,
        search: "",
        status__name: ""
    })

    // Hook de consulta para obtener clientes
    const { data: clientData, isFetching } = useGetClientQuery(filters, {
        refetchOnMountOrArgChange: true,
    })
    console.log("Datos de clientes:", clientData)

    return (
        <BaseLayout
            title="Directorio de Clientes"
            description="Panel principal para la administración de clientes, información de contacto y detalles financieros."
        >
            {/* Vista para dispositivos móviles (Restringida) */}
            <div className="md:hidden">
                <div className="flex items-center justify-center h-96 border rounded-lg bg-muted/20">
                    <div className="text-center p-8">
                        <h3 className="text-lg font-semibold mb-2">Panel de Administración</h3>
                        <p className="text-muted-foreground">
                            Por favor, acceda desde un equipo con mayor resolución de pantalla para visualizar la interfaz completa.
                        </p>
                    </div>
                </div>
            </div>

            {/* Vista de escritorio */}
            <div className="hidden h-full flex-1 flex-col px-4 md:px-6 md:flex space-y-4">
                <DataTable
                    data={clientData?.data || []} // Adaptado por si viene paginado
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
                    pagination={clientData?.pagination} // Asegúrate de que tu backend envíe este objeto
                    setFilter={setFilters}
                    page_size={filters.page_size}
                />
            </div>
        </BaseLayout>
    )
}