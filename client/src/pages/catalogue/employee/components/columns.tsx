"use client"

import React, { useState, useEffect } from "react"
import type { Column, ColumnDef, Row } from "@tanstack/react-table"
import { 
  ArrowDown, ArrowUp, ChevronsUpDown, EyeOff, Pencil, 
  EllipsisVertical, File, Plus 
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { z } from "zod"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

// Imports de tu UI (Asegúrate de que las rutas sean correctas)
import { Button } from "@/components/ui/button"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle 
} from "@/components/ui/dialog"
import { Form, FormLabel } from "@/components/ui/form"
import { FormInput } from "@/components/ui/input" 
import { cn } from "@/lib/utils"

// ----------------------------------------------------------------------------
// 1. CONFIGURACIÓN DEL MODAL (ZOD Y OPCIONES ACTUALIZADAS)
// ----------------------------------------------------------------------------
const formatSchema = z.object({
  formatType: z.string({ required_error: "Requerido" }).min(1, "Selecciona un formato"),
  requestType: z.string().optional(),
  
  // Datos Generales
  jobTitle: z.string().optional(),
  degree: z.string().optional(),
  admissionDate: z.string().optional(),
  department: z.string().optional(),
  immediateBoss: z.string().optional(),

  // Requerimientos de Equipo (Select Múltiple)
  equipmentRequirements: z.array(z.string()).default([]),
  redirectDetail: z.string().optional(),
  dataPath: z.string().optional(),

  // Arreglos para los múltiples selects de software
  basicSoftware: z.array(z.string()).default([]),
  adminSoftware: z.array(z.string()).default([]),
  operativeSoftware: z.array(z.string()).default([]),

  // Para FA2
  folderName: z.string().optional(),
  permissions: z.string().optional(),
})

type FormatFormValues = z.infer<typeof formatSchema>

const FORMAT_OPTIONS = [
  { label: "FA1-SI.014-B (Recursos Informáticos)", value: "FA1" },
  { label: "FA2-SI.017-C (Acceso a Carpetas)", value: "FA2" }
]

const REQUEST_TYPE_OPTIONS = [
  { label: "Alta", value: "ALTA" },
  { label: "Modificación", value: "MODIFICACION" },
  { label: "Baja", value: "BAJA" }
]

const PERMISSIONS_OPTIONS = [
  { label: "Solo Lectura (R)", value: "LECTURA" },
  { label: "Lectura y Ejecución (X)", value: "LECTURA_EJECUCION" }
]

// Opciones mapeadas para tu FormInput (Select múltiple)
const EQUIPMENT_OPTIONS = ["PC/Laptop Personal", "PC/Laptop Compartido", "VPN", "Correo Corporativo", "Correo Auxiliar", "Redirección correo anterior", "Acceso a datos anteriores"].map(s => ({ label: s, value: s }))
const BASIC_SOFTWARE_OPTIONS = ["Office", "Lector PDF", "Explorador", "Scaner", "Editor PDF", "Mensajero", "Proyectos", "Compresor", "Cliente Correo", "Impresora", "Diagramas", "Conferencia", "Mesa de ayuda"].map(s => ({ label: s, value: s }))
const ADMIN_SOFTWARE_OPTIONS = ["SIAC", "Verifarma", "Delta OHM", "Netsuite"].map(s => ({ label: s, value: s }))
const OPERATIVE_SOFTWARE_OPTIONS = ["Empower", "Open Labs", "Spectraa", "Masslinx"].map(s => ({ label: s, value: s }))

// ----------------------------------------------------------------------------
// 2. COMPONENTE DEL MODAL
// ----------------------------------------------------------------------------
interface FormatGeneratorModalProps {
  isOpen: boolean
  onClose: () => void
  employee: any
  initialFormat?: "FA1" | "FA2" | ""
}

export function FormatGeneratorModal({ isOpen, onClose, employee, initialFormat = "" }: FormatGeneratorModalProps) {
  const form = useForm<FormatFormValues>({
    resolver: zodResolver(formatSchema),
    defaultValues: {
      formatType: initialFormat,
      requestType: "ALTA",
      equipmentRequirements: [],
      basicSoftware: [],
      adminSoftware: [],
      operativeSoftware: [],
    },
  })

  const currentFormat = useWatch({ control: form.control, name: "formatType" })
  const equipmentReqs = useWatch({ control: form.control, name: "equipmentRequirements" }) || []
  
  // Validamos si seleccionó las opciones que requieren texto adicional
  const needsRedirect = equipmentReqs.includes("Redirección correo anterior")
  const needsDataAccess = equipmentReqs.includes("Acceso a datos anteriores")

  useEffect(() => {
    if (isOpen) {
      form.setValue("formatType", initialFormat)
    } else {
      form.reset()
    }
  }, [isOpen, initialFormat, form])

  const onSubmit = (data: FormatFormValues) => {
    console.log("Enviando al back:", data)
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto p-6 gap-0">
        <DialogHeader className="mb-6 text-left">
          <DialogTitle className="text-xl font-bold">Generar Formato SI</DialogTitle>
          <DialogDescription className="text-sm mt-1.5 text-muted-foreground">
            Crea un nuevo formato para <span className="font-medium text-foreground capitalize">{employee?.first_name?.toLowerCase()} {employee?.father_last_name?.toLowerCase()}</span>.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            
            <FormInput control={form.control} name="formatType" label="Tipo de Formato *" options={FORMAT_OPTIONS} required />

            {currentFormat === "FA1" && (
              <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                <FormInput control={form.control} name="requestType" label="Tipo de Solicitud" options={REQUEST_TYPE_OPTIONS} />
                
                {/* DATOS GENERALES */}
                <div className="space-y-4">
                  <FormLabel className="text-sm font-semibold text-foreground border-b pb-1 block">Datos Generales</FormLabel>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormInput control={form.control} name="jobTitle" label="Puesto" />
                    <FormInput control={form.control} name="degree" label="Título" />
                    <FormInput control={form.control} name="admissionDate" label="Fecha de Ingreso" type="date" />
                    <FormInput control={form.control} name="department" label="Área Asignada" />
                    <FormInput control={form.control} name="immediateBoss" label="Jefe Inmediato" className="sm:col-span-2" />
                  </div>
                </div>

                {/* REQUERIMIENTO DE EQUIPO (SELECT MÚLTIPLE) */}
                <div className="space-y-4">
              
                  <div className="grid grid-cols-1 gap-4">
                    <FormInput control={form.control} name="equipmentRequirements" label="Seleccionar Equipo y Accesos" options={EQUIPMENT_OPTIONS} multiple />
                    
                    {/* Inputs dinámicos si se seleccionan en el multiselect */}
                    {(needsRedirect || needsDataAccess) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border rounded-md bg-muted/20">
                        {needsRedirect && <FormInput control={form.control} name="redirectDetail" label="Detalle de redirección" placeholder="Ej. correo@anterior.com" />}
                        {needsDataAccess && <FormInput control={form.control} name="dataPath" label="Ruta de datos" placeholder="Ej. /Usuarios/Anterior" />}
                      </div>
                    )}
                  </div>
                </div>

                {/* SOFTWARE (SELECT MULTIPLE) */}
                <div className="space-y-4">
          
                  <div className="grid grid-cols-1 gap-4">
                    <FormInput control={form.control} name="basicSoftware" label="Software Básico" options={BASIC_SOFTWARE_OPTIONS} multiple />
                    <FormInput control={form.control} name="adminSoftware" label="Software Administrativo" options={ADMIN_SOFTWARE_OPTIONS} multiple />
                    <FormInput control={form.control} name="operativeSoftware" label="Software Operativo" options={OPERATIVE_SOFTWARE_OPTIONS} multiple />
                  </div>
                </div>
              </div>
            )}

            {currentFormat === "FA2" && (
              <div className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
                <FormInput control={form.control} name="folderName" label="Ruta / Nombre de la carpeta" placeholder="Ej. /Finanzas/Reportes_2024" />
                <FormInput control={form.control} name="permissions" label="Permisos Solicitados" options={PERMISSIONS_OPTIONS} />
              </div>
            )}

            <DialogFooter className="flex flex-row justify-end gap-3 pt-6 pb-2 border-t border-transparent sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10">
              <Button type="button" variant="outline" onClick={onClose} className="font-medium shadow-sm">Cancelar</Button>
              <Button type="submit" disabled={!currentFormat} className="font-medium shadow-sm"><Plus className="mr-2 h-4 w-4" /> Generar Formato</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

// ----------------------------------------------------------------------------
// 3. HEADER DE COLUMNAS
// ----------------------------------------------------------------------------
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
            {column.getIsSorted() === "desc" ? <ArrowDown className="ml-2 h-4 w-4 shrink-0" /> : column.getIsSorted() === "asc" ? <ArrowUp className="ml-2 h-4 w-4 shrink-0" /> : <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => column.toggleSorting(false)} className="cursor-pointer"><ArrowUp className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" /> Ascendente</DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)} className="cursor-pointer"><ArrowDown className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" /> Descendente</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => column.toggleVisibility(false)} className="cursor-pointer"><EyeOff className="mr-2 h-3.5 w-3.5 text-muted-foreground/70" /> Ocultar</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// ----------------------------------------------------------------------------
// 4. ACCIONES DE FILA (AQUÍ SE ABRE EL MODAL)
// ----------------------------------------------------------------------------
interface DataTableRowActionsProps<TData> {
  row: Row<TData>
  onDelete?: (id: number | string) => void
}

export function DataTableRowActions<TData>({ row, onDelete }: DataTableRowActionsProps<TData>) {
  const data = row.original as any
  const navigate = useNavigate()
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedFormat, setSelectedFormat] = useState<"FA1" | "FA2" | "">("")

  const handleOpenFormat = (format: "FA1" | "FA2") => {
    setSelectedFormat(format)
    setIsModalOpen(true)
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="mx-auto flex h-8 w-8 p-0 hover:bg-muted data-[state=open]:bg-muted cursor-pointer">
            <EllipsisVertical className="h-4 w-4" />
            <span className="sr-only">Abrir menú</span>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-[200px]">
          <DropdownMenuItem className="cursor-pointer flex items-center" onClick={() => handleOpenFormat("FA2")}>
            <File className="mr-2 h-4 w-4 text-muted-foreground" /> Generar formatos
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="cursor-pointer flex items-center" onClick={() => navigate(`/employee-cat/edit/${data?.id}`)}>
            <Pencil className="mr-2 h-4 w-4 text-muted-foreground" /> Editar empleado
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <FormatGeneratorModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        employee={data}
        initialFormat={selectedFormat}
      />
    </>
  )
}

// ----------------------------------------------------------------------------
// 5. DEFINICIÓN DE COLUMNAS
// ----------------------------------------------------------------------------
export const columns: ColumnDef<any>[] = [
  {
    accessorKey: "id",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Id" />,
    cell: ({ row }) => <div className="text-center w-full">{row.getValue("id")}</div>,
    enableSorting: false, enableHiding: false,
  },
  {
    accessorKey: "first_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Nombre" />,
    cell: ({ row }) => <div className="text-center w-full font-medium">{row.getValue("first_name")}</div>,
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "father_last_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Primer Apellido" />,
    cell: ({ row }) => <div className="text-center w-full">{row.getValue("father_last_name")}</div>,
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "mother_last_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Segundo Apellido" />,
    cell: ({ row }) => <div className="text-center w-full">{row.getValue("mother_last_name")}</div>,
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "gender",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Genero" />,
    cell: ({ row }) => <div className="text-center w-full">{row.getValue("gender")}</div>,
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "curp",
    header: ({ column }) => <DataTableColumnHeader column={column} title="CURP" />,
    cell: ({ row }) => <div className="text-center w-full">{row.getValue("curp")}</div>,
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