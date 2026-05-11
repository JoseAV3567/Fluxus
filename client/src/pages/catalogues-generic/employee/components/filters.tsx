"use client"

import type { Table as TanStackTable } from "@tanstack/react-table"
import { X, Settings2, Plus, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useNavigate } from "react-router-dom"
import { DataTableFacetedFilter } from "@/components/data-table-faceted-filter"

// Importamos tus hooks (Ajusta las rutas según la estructura de tu proyecto)
import { useGetStatusSelectQuery } from "@/services/base.services"
import { useGetDepartmentSelectQuery } from "@/services/department.services" // <-- Ajusta esta ruta
import { useGetPositionSelectQuery } from "@/services/position.services"     // <-- Ajusta esta ruta

export interface DataTableFiltersProps<TData> {
  table: TanStackTable<TData>
  onAddRecord?: (data: any) => void
  // 1. Actualizamos la interfaz para incluir todos los filtros
  setFilter: React.Dispatch<React.SetStateAction<{
    page: number;
    page_size: number;
    search: string;
    status__name: string;
    department__name: string; // Agregado
    position__name: string;   // Agregado
  }>>
  currentSearch: string
}

export function DataTableFilters<TData>({ table, onAddRecord, setFilter, currentSearch }: DataTableFiltersProps<TData>) {
  const navigate = useNavigate()

  // 2. Evaluamos si CUALQUIER filtro está activo para mostrar el botón "Limpiar"
  const isFiltered =
    currentSearch.length > 0 ||
    (table.getColumn("status_name")?.getFilterValue() as string[])?.length > 0 ||
    (table.getColumn("department_name")?.getFilterValue() as string[])?.length > 0 ||
    (table.getColumn("position_name")?.getFilterValue() as string[])?.length > 0

  const handleSearchChange = (value: string) => {
    setFilter(prev => ({
      ...prev,
      search: value,
      page: 1
    }))
  }

  const handleClearFilters = () => {
    // 3. Limpiamos TODAS las variables del estado global
    setFilter(prev => ({
      ...prev,
      search: "",
      status__name: "",
      department__name: "",
      position__name: "",
      page: 1
    }))

    // 4. Limpiamos el estado interno de la tabla para cada columna
    table.getColumn("status_name")?.setFilterValue(undefined)
    table.getColumn("department_name")?.setFilterValue(undefined)
    table.getColumn("position_name")?.setFilterValue(undefined)
  }

  // 5. Consumimos las APIs para obtener las opciones de cada filtro
  const { data: status_data } = useGetStatusSelectQuery({
    refetchOnMountOrArgChange: true,
  })
  const { data: department_data } = useGetDepartmentSelectQuery({})
  const { data: position_data } = useGetPositionSelectQuery({})

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar..."
            value={currentSearch}
            onChange={(event) => handleSearchChange(event.target.value)}
            className="pl-9 h-8 w-[150px] lg:w-[250px]"
          />
        </div>

        <DataTableFacetedFilter
          column={table.getColumn("status_name")}
          title="Estatus"
          options={status_data || []}
          setFilter={setFilter}
          filterKey="status__name"
        />
        <DataTableFacetedFilter
          column={table.getColumn("department_name")}
          title="Departamento"
          // 6. Pasamos la data correcta de departamentos
          options={department_data || []}
          setFilter={setFilter}
          filterKey="department__name"
        />
        <DataTableFacetedFilter
          column={table.getColumn("position_name")}
          title="Posición"
          // 7. Pasamos la data correcta de posiciones
          options={position_data || []}
          setFilter={setFilter}
          filterKey="position__name"
        />

        {isFiltered && (
          <Button variant="ghost" onClick={handleClearFilters} className="h-8 px-2 lg:px-3 cursor-pointer">
            Limpiar <X className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="ml-auto hidden h-8 lg:flex cursor-pointer mr-2">
            <Settings2 className="mr-2 h-4 w-4" /> Columnas
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[150px]">
          <DropdownMenuLabel>Alternar columnas</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {table.getAllColumns().filter((column) => typeof column.accessorFn !== "undefined" && column.getCanHide()).map((column) => (
            <DropdownMenuCheckboxItem key={column.id} className="capitalize cursor-pointer" checked={column.getIsVisible()} onCheckedChange={(value) => column.toggleVisibility(!!value)}>
              {column.id}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Button variant="default" size="sm" className="cursor-pointer" onClick={() => navigate("/employee-cat/add")}>
        <Plus className="w-4 h-4 mr-2" /> Agregar
      </Button>
    </div>
  )
}