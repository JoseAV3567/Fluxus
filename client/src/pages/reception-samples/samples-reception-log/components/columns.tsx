"use client"

import type { Column, ColumnDef, Row } from "@tanstack/react-table"
import {
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  EyeOff,
  Pencil,
  EllipsisVertical,
  Check,
  X // <-- Nuevo icono agregado
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useNavigate } from "react-router-dom"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// ==========================================
// HEADER COMPONENT (Sin cambios, estaba bien)
// ==========================================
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

  // Aquí puedes crear la función para generar el formato (PDF, Excel, etc.)
  const handleGenerateFormat = () => {
    console.log("Generando formato de bitácora para ID:", data.id)
    // TODO: Lógica para descargar o imprimir formato
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 cursor-pointer hover:bg-muted data-[state=open]:bg-muted">
          <EllipsisVertical className="size-4" />
          <span className="sr-only">Abrir menú de acciones</span>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-[220px]">
        {/* OPCIÓN 1: EDITAR */}
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => navigate(`/reception-samples/edit/${data.id}`)}
        >
          <Pencil className="mr-2 h-4 w-4 text-muted-foreground" />
          <span>Editar registro</span>
        </DropdownMenuItem>


      </DropdownMenuContent>
    </DropdownMenu>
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
    accessorKey: "folios_list",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Folios" />,
    cell: ({ row }) => {
      const val = row.getValue("folios_list") as string[]
      if (!val || val.length === 0) {
        return <div className="text-center w-full font-medium text-muted-foreground">N/A</div>
      }
      return (
        <div className="text-center w-full font-medium">
          {val.join(", ")}
        </div>
      )
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "reception_datetime",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Fecha y Hora" />,
    cell: ({ row }) => {
      const val = row.getValue("reception_datetime") as string
      // Formateo de fecha más limpio
      const formattedDate = val
        ? new Date(val).toLocaleString('es-MX', {
          day: '2-digit', month: 'short', year: 'numeric',
          hour: '2-digit', minute: '2-digit'
        })
        : "N/A"
      return <div className="text-center w-full">{formattedDate}</div>
    },
  },
  {
    accessorKey: "client",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Folio de cliente" />,
    cell: ({ row }) => {
      const val = row.getValue("client") as any
      const displayValue = typeof val === 'object' && val !== null ? val.name : val
      return <div className="text-center w-full truncate max-w-[200px]">{displayValue || "N/A"}</div>
    },
  },
  {
    accessorKey: "analysis_request",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Solicitud de Análisis" />,
    cell: ({ row }) => {
      const isRequested = row.getValue("analysis_request") as boolean;

      return (
        <div className="flex justify-center items-center w-full">
          {isRequested ? (
            <div
              className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-600/40 dark:bg-blue-900/20 dark:text-blue-500 dark:ring-blue-500/40"
              title="Solicitud incluida"
            >
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
            </div>
          ) : (
            <div
              className="flex h-5 w-5 items-center justify-center rounded-full bg-red-50 text-red-600 ring-1 ring-inset ring-red-600/40 dark:bg-red-900/20 dark:text-red-500 dark:ring-red-500/40"
              title="No incluida"
            >
              <X className="h-3.5 w-3.5 stroke-[2.5]" />
            </div>
          )}
        </div>
      );
    },
  },
  {
    id: "actions",
    header: () => <div className="text-center w-full">Acciones</div>,
    cell: ({ row }) => (
      <div className="flex justify-center w-full">
        <DataTableRowActions row={row} />
      </div>
    ),
  },
]