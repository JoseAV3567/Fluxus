"use client"

import type { Table as TanStackTable } from "@tanstack/react-table"
import { X, Settings2, Plus, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useNavigate } from "react-router-dom"

export interface DataTableFiltersProps<TData> {
  table: TanStackTable<TData>
  onAddRecord?: (data: any) => void
  // Mantenemos solo las propiedades relevantes, cambiando status por commercialName
  setFilter: React.Dispatch<React.SetStateAction<{ page: number; page_size: number; search: string; commercialName: string }>>
  currentSearch: string
}

export function DataTableFilters<TData>({ table, onAddRecord, setFilter, currentSearch }: DataTableFiltersProps<TData>) {
  const navigate = useNavigate()

  // Se eliminó la validación de (table.getColumn("status_name")?.getFilterValue())
  const isFiltered = currentSearch.length > 0

  const handleSearchChange = (value: string) => {
    setFilter(prev => ({
      ...prev,
      search: value,
      page: 1
    }))
  }

  const handleClearFilters = () => {
    setFilter(prev => ({
      ...prev,
      search: "",
      commercialName: "", // Limpiamos el filtro de commercialName en su lugar
      page: 1
    }))
    // Se eliminó table.getColumn("status_name")?.setFilterValue(undefined)
  }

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

      <Button variant="default" size="sm" className="cursor-pointer" onClick={() => navigate("/catalogs/pharmaceutical-forms-cat/add")}>
        <Plus className="w-4 h-4 mr-2" /> Agregar
      </Button>
    </div>
  )
}