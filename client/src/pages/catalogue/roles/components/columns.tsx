"use client"

import type { Column, ColumnDef, Row } from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff, Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useNavigate } from "react-router-dom"

export function DataTableColumnHeader<TData, TValue>({ column, title, className }: { column: Column<TData, TValue>, title: string, className?: string }) {
  if (!column.getCanSort()) {
    return <div className={cn("text-center w-full", className)}>{title}</div>
  }

  return (
    <div className={cn("flex w-full justify-center", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="mx-auto flex h-8 items-center justify-center data-[state=open]:bg-accent cursor-pointer hover:bg-muted">
            <span>{title}</span>
            {column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 h-4 w-4 shrink-0" />
            ) : column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 h-4 w-4 shrink-0" />
            ) : (
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => column.toggleSorting(false)} className="cursor-pointer">
            <ArrowUp className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" /> Ascendente
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)} className="cursor-pointer">
            <ArrowDown className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" /> Descendente
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => column.toggleVisibility(false)} className="cursor-pointer">
            <EyeOff className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" /> Ocultar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export function DataTableRowActions<TData>({ row }: { row: Row<TData> }) {
  const data = row.original as any
  const navigate = useNavigate()

  return (
    <Button
      variant="ghost"
      className="mx-auto flex h-8 w-8 p-0 hover:bg-muted cursor-pointer"
      onClick={() => navigate(`/roles-cat/edit/${data?.id}`)}
    >
      <Pencil className="h-4 w-4" />
      <span className="sr-only">Editar</span>
    </Button>
  )
}

export const columns: ColumnDef<any>[] = [
  {
    accessorKey: "id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Id" />,
    cell: ({ row }) => <div className="text-center w-full">{row.getValue("id")}</div>,
    enableSorting: false, enableHiding: false,
  },
  {
    accessorKey: "name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Nombre" />,
    cell: ({ row }) => {
      const val = row.getValue("name") as string
      return <div className="text-center w-full font-medium">{val}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "status_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Estatus" />,
    cell: ({ row }) => {
      const val = row.getValue("status_name") as string
      return <div className="text-center w-full">{val}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "permissions_detail",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Permisos" />,
    cell: ({ row }) => {
      // 1. Extraemos el array de permisos de la fila
      const permissions = row.getValue("permissions_detail") as Array<{ name: string; status_name: string }>;

      // 2. Si no hay permisos, retornamos un aviso o vacío
      if (!permissions || permissions.length === 0) {
        return <div className="text-center w-full text-muted-foreground italic">Sin permisos</div>;
      }

      // 3. Mapeamos los nombres de los permisos
      // Puedes unirlos con comas o usar un contenedor con flex-wrap
      return (
        <div className="flex flex-wrap justify-center gap-1 w-full max-w-[300px] mx-auto">
          {permissions.map((p, index) => (
            <span
              key={index}
              className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10"
            >
              {p.name}
            </span>
          ))}
        </div>
      );
    },
    // Opcional: Si quieres que el filtrado global funcione buscando por nombre de permiso
    filterFn: (row, id, value) => {
      const perms = row.getValue(id) as any[];
      return perms.some(p => value.includes(p.name));
    },
  },
  {
    id: "actions",
    header: () => <div className="text-center w-full font-medium text-sm">Opciones</div>,
    cell: ({ row }) => (
      <div className="flex w-full items-center justify-center">
        <DataTableRowActions row={row} />
      </div>
    ),
  },
]