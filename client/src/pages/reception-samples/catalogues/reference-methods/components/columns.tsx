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
      onClick={() => navigate(`/catalogs/reference-methods-cat/edit/${data?.id}`)}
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
    accessorKey: "reference",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Referencia" />,
    cell: ({ row }) => {
      const val = row.getValue("reference") as string
      return <div className="text-center w-full font-medium">{val}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "code",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Código" />,
    cell: ({ row }) => {
      const val = row.getValue("code") as string
      return <div className="text-center w-full font-medium">{val}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "validity",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Validez" />,
    cell: ({ row }) => {
      const val = row.getValue("validity") as string
      return <div className="text-center w-full font-medium">{val}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "method_type",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Tipo de Método" />,
    cell: ({ row }) => {
      const val = row.getValue("method_type") as string
      return <div className="text-center w-full font-medium">{val}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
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