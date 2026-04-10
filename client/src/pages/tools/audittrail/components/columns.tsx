import type { Column, ColumnDef, Row } from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff, Pencil } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useNavigate } from "react-router-dom"

// =========================================================================
// FUNCIÓN AUXILIAR: Para formatear valores y evitar el [object Object]
// =========================================================================
const formatValue = (rawVal: any) => {
  if (rawVal === null || rawVal === undefined || rawVal === "") return "-";

  // Si el valor es un objeto o arreglo
  if (typeof rawVal === "object") {
    // Si es un arreglo (ej: multiples M2M que llegaron como lista de objetos)
    if (Array.isArray(rawVal)) {
      return rawVal.map(item => {
        if (typeof item === "object" && item !== null) {
          // Intenta extraer 'name', 'nombre', 'id' o 'pk'. Si no, lo convierte a JSON.
          return item.name || item.nombre || item.id || item.pk || JSON.stringify(item);
        }
        return String(item);
      }).join(", ");
    }
    
    // Si es un solo objeto (ej: un ForeignKey que llegó como diccionario)
    return rawVal.name || rawVal.nombre || rawVal.id || rawVal.pk || JSON.stringify(rawVal);
  }

  // Comportamiento normal para strings/números
  const val = String(rawVal);
  if (val.includes(".") && !isNaN(Number(val))) {
    return val.split(".")[0];
  }
  return val;
};

// =========================================================================
// COMPONENTES DE LA TABLA
// =========================================================================

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  className
}: {
  column: Column<TData, TValue>,
  title: string,
  className?: string
}) {
  if (!column.getCanSort()) {
    return <div className={cn("text-center w-full", className)}>{title}</div>
  }

  return (
    <div className={cn("flex w-full justify-center", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="mx-auto flex h-8 items-center justify-center data-[state=open]:bg-accent cursor-pointer hover:bg-muted"
          >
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
      onClick={() => navigate(`/status-cat/edit/${data?.id}`)}
    >
      <Pencil className="h-4 w-4" />
      <span className="sr-only">Editar</span>
    </Button>
  )
}

// =========================================================================
// DEFINICIÓN DE COLUMNAS
// =========================================================================

export const columns: ColumnDef<any>[] = [
  {
    accessorKey: "id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Id" />,
    cell: ({ row }) => {
      const val = row.getValue("id") as string
      return <div className="text-center w-full">{val || "-"}</div>
    },
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "action_display",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Acción" />,
    cell: ({ row }) => {
      const val = row.getValue("action_display") as string
      return <div className="text-center w-full font-medium">{val || "-"}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "model_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Modelo" />,
    cell: ({ row }) => {
      const val = row.getValue("model_name") as string
      return <div className="text-center w-full">{val || "-"}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    id: "usuario",
    accessorFn: (row) => row.serialized_data?.usuario_autorizador,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Usuario realizo cambio" />,
    cell: ({ row }) => {
      const val = row.getValue("usuario") as string
      return <div className="text-center w-full">{val || "-"}</div>
    },
  },
  {
    accessorKey: "reason",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Razón" />,
    cell: ({ row }) => {
      const val = row.getValue("reason") as string
      return <div className="text-center w-full">{val || "-"}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    id: "object_change",
    accessorFn: (row) => row.object_change,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Objeto" />,
    cell: ({ row }) => {
      const obj = row.getValue("object_change") as any
      return (
        <div className="flex flex-col items-center w-full text-center">
          <span className="font-medium">{obj?.name || "-"}</span>
          <span className="text-[10px] text-muted-foreground">PK: {obj?.pk || "-"}</span>
        </div>
      )
    },
  },
  {
    id: "field",
    accessorFn: (row) => row.changes,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Campo Modificado" />,
    cell: ({ row }) => {
      const changes = row.getValue("field") as any[];
      if (!changes || changes.length === 0) return <div className="text-center w-full">-</div>;
      
      return (
        <div className="flex flex-col gap-2 text-center w-full font-mono text-xs uppercase">
          {changes.map((change, index) => (
            <div key={index} className="border-b border-border/40 last:border-none pb-1 last:pb-0 min-h-[1.5rem] flex items-center justify-center">
              {change.field ? change.field.replace("_", " ") : "-"}
            </div>
          ))}
        </div>
      )
    },
  },
  {
    id: "previous_value",
    accessorFn: (row) => row.changes,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Valor Anterior" />,
    cell: ({ row }) => {
      const changes = row.getValue("previous_value") as any[];
      if (!changes || changes.length === 0) return <div className="text-center w-full">-</div>;

      return (
        <div className="flex flex-col gap-2 text-center w-full text-xs">
          {changes.map((change, index) => (
            <div key={index} className="border-b border-border/40 last:border-none pb-1 last:pb-0 min-h-[1.5rem] flex items-center justify-center">
              {formatValue(change.previous_value)}
            </div>
          ))}
        </div>
      )
    },
  },
  {
    id: "current_value",
    accessorFn: (row) => row.changes,
    header: ({ column }) => <DataTableColumnHeader column={column} title="Valor Nuevo" />,
    cell: ({ row }) => {
      const changes = row.getValue("current_value") as any[];
      if (!changes || changes.length === 0) return <div className="text-center w-full">-</div>;

      return (
        <div className="flex flex-col gap-2 text-center w-full text-xs">
          {changes.map((change, index) => (
            <div key={index} className="border-b border-border/40 last:border-none pb-1 last:pb-0 min-h-[1.5rem] flex items-center justify-center">
               {formatValue(change.current_value)}
            </div>
          ))}
        </div>
      )
    },
  },
  {
    accessorKey: "additional_notes",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Notas Adicionales" />,
    cell: ({ row }) => {
      const val = row.getValue("additional_notes") as string
      return <div className="text-center w-full">{val || "-"}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "date",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Fecha" />,
    cell: ({ row }) => {
      const val = row.getValue("date") as string
      return <div className="text-center w-full">{val || "-"}</div>
    },
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
]