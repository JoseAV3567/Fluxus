import { type Table } from "@tanstack/react-table"
import { Search, X, Settings2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { DataTableFacetedFilter } from "./data-table-faceted-filter"
import { UserFormDialog } from "./user-form-dialog"

// Definimos el tipo para las opciones de los filtros
export interface FilterOption {
  label: string
  value: string
}

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  globalFilter: string
  setGlobalFilter: (value: string) => void
  onAddUser?: (userData: any) => void
  roleOptions?: FilterOption[]
  permissionOptions?: FilterOption[]
  statusOptions?: FilterOption[]
}

export function DataTableToolbar<TData>({
  table,
  globalFilter,
  setGlobalFilter,
  onAddUser,
  roleOptions = [],
  permissionOptions = [],
  statusOptions = []
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 items-center space-x-2 flex-wrap gap-y-2">
        <div className="relative max-w-sm mr-2">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar usuarios..."
            value={globalFilter ?? ""}
            onChange={(event) => setGlobalFilter(String(event.target.value))}
            className="pl-9 h-8 w-[150px] lg:w-[250px]"
          />
        </div>

        {/* Filtro de Roles */}
        {table.getColumn("roles") && roleOptions.length > 0 && (
          <DataTableFacetedFilter
            column={table.getColumn("roles")}
            title="Roles"
            options={roleOptions}
          />
        )}

        {/* Filtro de Permisos */}
        {table.getColumn("permissions") && permissionOptions.length > 0 && (
          <DataTableFacetedFilter
            column={table.getColumn("permissions")}
            title="Permisos"
            options={permissionOptions}
          />
        )}

        {/* Filtro de Estado */}
        {table.getColumn("status_name") && statusOptions.length > 0 && (
          <DataTableFacetedFilter
            column={table.getColumn("status_name")}
            title="Estatus"
            options={statusOptions}
          />
        )}

        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3 cursor-pointer"
          >
            Reset
            <X className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 cursor-pointer hidden lg:flex">
              <Settings2 className="mr-2 h-4 w-4" />
              View
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[150px]">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => {
                return (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="capitalize cursor-pointer"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                )
              })}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="[&>button]:h-8">
          <UserFormDialog onAddUser={onAddUser} />
        </div>
      </div>
    </div>
  )
}