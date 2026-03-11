import * as React from "react"
import type { Table as TanStackTable } from "@tanstack/react-table"
import { X, Settings2, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

function AddTaskModal({ onAddTask }: { onAddTask?: (data: any) => void }) {
  const [open, setOpen] = React.useState(false)
  // Estado inicial limpio
  const [formData, setFormData] = React.useState({ id: "", name: "", description: "" })
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  // Generador de ID simple para simular uno nuevo si es necesario
  const generateId = () => `ITEM-${Math.floor(Math.random() * 9999) + 1000}`

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      setErrors({ name: "El nombre es requerido" })
      return
    }

    onAddTask?.({ ...formData, id: generateId() })
    setFormData({ id: "", name: "", description: "" })
    setErrors({})
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="default" size="sm" className="cursor-pointer">
          <Plus className="w-4 h-4 mr-2" /> Agregar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Agregar Nuevo Registro</DialogTitle>
          <DialogDescription>Ingresa los detalles del nuevo elemento.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre *</Label>
            <Input id="name" value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Input id="description" value={formData.description} onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="cursor-pointer">Cancelar</Button>
            <Button type="submit" className="cursor-pointer">Guardar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export interface DataTableFiltersProps<TData> {
  table: TanStackTable<TData>
  onAddRecord?: (data: any) => void
}

export function DataTableFilters<TData>({ table, onAddRecord }: DataTableFiltersProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        <Input
          placeholder="Buscar..."
          // Cambié 'title' por 'name' ya que es la columna que definimos en columns.tsx
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) => table.getColumn("name")?.setFilterValue(event.target.value)}
          className="h-8 w-[150px] lg:w-[250px] cursor-text"
        />
        {isFiltered && (
          <Button variant="ghost" onClick={() => table.resetColumnFilters()} className="h-8 px-2 lg:px-3 cursor-pointer">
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
      <AddTaskModal onAddTask={onAddRecord} />
    </div>
  )
}