"use client"

import { useState, useEffect, useMemo } from "react"
import type { Column, ColumnDef, Row } from "@tanstack/react-table"
import {
  ArrowDown, ArrowUp, ChevronsUpDown, EyeOff, Pencil,
  EllipsisVertical, File, Plus, UserCheck2Icon, ShieldCheck, Loader2, AlertCircle
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { z } from "zod"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

// Imports de UI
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
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

// Imports de Servicios (Asegúrate de tener estos hooks exportados en tu apiSlice)
import {
  useGetRolesSelectQuery,
  useCreateFromEmployeeMutation, // Usamos la mutación que vincula
  useLazyVerifyEmployeeUserQuery // Usamos la consulta Lazy para verificar
} from '@/services/users.services'

/* ========================================================================== */
/* 1. MODAL DE FORMATOS                                                       */
/* ========================================================================== */

const formatSchema = z.object({
  formatType: z.string({ required_error: "Requerido" }).min(1, "Selecciona un formato"),
  requestType: z.string().optional(),
  jobTitle: z.string().optional(),
  degree: z.string().optional(),
  admissionDate: z.string().optional(),
  department: z.string().optional(),
  immediateBoss: z.string().optional(),
  equipmentRequirements: z.array(z.string()).default([]),
  redirectDetail: z.string().optional(),
  dataPath: z.string().optional(),
  basicSoftware: z.array(z.string()).default([]),
  adminSoftware: z.array(z.string()).default([]),
  operativeSoftware: z.array(z.string()).default([]),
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

const EQUIPMENT_OPTIONS = ["PC/Laptop Personal", "PC/Laptop Compartido", "VPN", "Correo Corporativo", "Correo Auxiliar", "Redirección correo anterior", "Acceso a datos anteriores"].map(s => ({ label: s, value: s }))
const BASIC_SOFTWARE_OPTIONS = ["Office", "Lector PDF", "Explorador", "Scaner", "Editor PDF", "Mensajero", "Proyectos", "Compresor", "Cliente Correo", "Impresora", "Diagramas", "Conferencia", "Mesa de ayuda"].map(s => ({ label: s, value: s }))
const ADMIN_SOFTWARE_OPTIONS = ["SIAC", "Verifarma", "Delta OHM", "Netsuite"].map(s => ({ label: s, value: s }))
const OPERATIVE_SOFTWARE_OPTIONS = ["Empower", "Open Labs", "Spectraa", "Masslinx"].map(s => ({ label: s, value: s }))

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
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    <FormInput control={form.control} name="equipmentRequirements" label="Seleccionar Equipo y Accesos" options={EQUIPMENT_OPTIONS} multiple />
                    {(needsRedirect || needsDataAccess) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 border rounded-md bg-muted/20">
                        {needsRedirect && <FormInput control={form.control} name="redirectDetail" label="Detalle de redirección" placeholder="Ej. correo@anterior.com" />}
                        {needsDataAccess && <FormInput control={form.control} name="dataPath" label="Ruta de datos" placeholder="Ej. /Usuarios/Anterior" />}
                      </div>
                    )}
                  </div>
                </div>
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

/* ========================================================================== */
/* 2. MODAL DE USUARIO (Soporte Múltiples Roles y Verificación)               */
/* ========================================================================== */

const quickUserSchema = z.object({
  email: z.string().email("CORREO INVÁLIDO"),
  roles: z.array(z.string()).min(1, "DEBES SELECCIONAR AL MENOS UN ROL")
})

export function UserQuickGeneratorModal({ isOpen, onClose, employee }: { isOpen: boolean, onClose: () => void, employee: any }) {
  const { data: rolesData = [] } = useGetRolesSelectQuery({})
  const [createFromEmployee, { isLoading: isCreating }] = useCreateFromEmployeeMutation()
  const [triggerVerify, { isFetching: isVerifying }] = useLazyVerifyEmployeeUserQuery()

  // Estados de bloqueo
  const [isBlocked, setIsBlocked] = useState(false)
  const [blockMessage, setBlockMessage] = useState("")
  const [suggestedUsername, setSuggestedUsername] = useState("")

  const form = useForm({
    resolver: zodResolver(quickUserSchema),
    defaultValues: { email: "", roles: [] }
  })

  // Contraseña auto-generada única y segura
  const autoGeneratedPassword = useMemo(() => {
    if (!isOpen) return ""
    const uniqueHash = Math.random().toString(36).substring(2, 6).toUpperCase()
    const uniqueNumber = Math.floor(1000 + Math.random() * 9000)
    return `FLUXUS@${uniqueHash}${uniqueNumber}!`
  }, [isOpen])

  // Verificamos en la API al abrir el modal
  // Verificamos en la API al abrir el modal
  useEffect(() => {
    if (isOpen && employee) {
      // Validación local rápida: ¿El empleado ya trae un ID de usuario?
      if (employee.user || employee.id_usuario) {
        setIsBlocked(true)
        setBlockMessage("Este empleado ya tiene un usuario de sistema asignado.")
        return;
      }

      // Validamos en la API enviando también el ID del empleado
      triggerVerify({
        employee_id: employee.id,
        first_name: employee.first_name,
        father_last_name: employee.father_last_name,
        mother_last_name: employee.mother_last_name
      }).unwrap()
        .then((res) => {
          if (!res.available) {
            setIsBlocked(true)
            setBlockMessage(res.message || "No se pudo generar un usuario o ya existe uno para este empleado.")
          } else {
            setIsBlocked(false)
            setBlockMessage("")
            setSuggestedUsername(res.suggested_username)

            // 💡 AQUÍ AUTOCOMPLETAMOS EL CORREO
            // Convertimos el usuario sugerido a minúsculas y agregamos el dominio
            const autoEmail = `${res.suggested_username.toLowerCase()}@quallycorp.com.mx`

            // Inyectamos el correo generado en el formulario
            form.reset({ email: autoEmail, roles: [] })
          }
        })
        .catch(() => {
          setIsBlocked(true)
          setBlockMessage("Error al conectar con el servidor para validar el usuario.")
        })
    } else {
      setIsBlocked(false)
      form.reset({ email: "", roles: [] })
    }
  }, [isOpen, employee, triggerVerify, form])

  const onSubmit = async (values: z.infer<typeof quickUserSchema>) => {
    try {
      const payload = {
        employee_id: employee.id, // VINCULAMOS AL EMPLEADO
        email: values.email,
        roles: values.roles,
        password: autoGeneratedPassword,
        first_name: employee.first_name,
        father_last_name: employee.father_last_name,
        mother_last_name: employee.mother_last_name,
        create_type: "from_employee"
      }

      await createFromEmployee(payload).unwrap()

      // 1. CERRAMOS EL MODAL Y LIMPIAMOS PRIMERO
      onClose()
      form.reset()

      // 2. MOSTRAMOS LA ALERTA CON RETRASO PARA EVITAR BLOQUEO DE RADIX UI
      setTimeout(() => {
        showSuccessAlert("¡Usuario Creado!", `Acceso generado correctamente para ${suggestedUsername}`)
      }, 150)

    } catch (error: any) {
      // Aplicamos el mismo truco si queremos mostrar alerta de error tras cerrar el modal
      onClose()
      setTimeout(() => {
        showErrorAlert("Error", error?.data?.error || "No se pudo crear el usuario.")
      }, 150)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] p-6 gap-0">
        <DialogHeader className="mb-6 text-left">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <UserCheck2Icon className="h-5 w-5 text-blue-600" /> Generar Acceso
          </DialogTitle>
          <DialogDescription className="text-sm mt-1.5 text-muted-foreground">
            Creando cuenta para <span className="font-medium text-foreground capitalize">{employee?.first_name?.toLowerCase()} {employee?.father_last_name?.toLowerCase()}</span>.
          </DialogDescription>
        </DialogHeader>

        {isVerifying ? (
          <div className="flex flex-col items-center justify-center py-10">
            <Loader2 className="h-9 w-9 animate-spin mb-3 text-blue-600" />
            <p className="text-sm font-medium text-muted-foreground">Validando empleado en el sistema...</p>
          </div>
        ) : isBlocked ? (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex gap-3 text-red-800 mb-6">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-red-600" />
            <div>
              <h4 className="font-bold text-sm">Operación Bloqueada</h4>
              <p className="text-sm mt-1 text-red-700/90">{blockMessage}</p>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-blue-50/50 border border-blue-100 p-5 rounded-xl space-y-4 mb-6 shadow-sm">
              <div className="flex justify-between items-center border-b border-blue-100 pb-2">
                <span className="text-blue-700 font-semibold text-xs uppercase tracking-wider">Usuario de Sistema</span>
                <span className="font-mono font-bold text-lg text-blue-900 tracking-tight">
                  {suggestedUsername}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <div className="space-y-0.5">
                  <span className="text-zinc-500 font-medium text-xs uppercase tracking-wider block">Contraseña Provisional</span>
                  <code className="bg-white border border-blue-200 px-3 py-1.5 rounded-md text-blue-600 font-mono font-extrabold text-sm shadow-sm inline-block">
                    {autoGeneratedPassword}
                  </code>
                </div>
                <div className="text-right">
                  <span className="text-zinc-400 text-[10px] leading-tight block">El usuario deberá cambiarla<br />en su primer inicio.</span>
                </div>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
                <FormInput control={form.control} name="email" label="Correo Corporativo *" placeholder="ejemplo@empresa.com" />
                <FormInput control={form.control} name="roles" label="Roles Asignados *" options={rolesData} multiple />

                <DialogFooter className="flex flex-row justify-end gap-3 pt-6 pb-2 border-t border-transparent mt-4">
                  <Button type="button" variant="outline" onClick={onClose} disabled={isCreating} className="font-medium shadow-sm">
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={isCreating} className="bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm px-6">
                    {isCreating ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                    Confirmar y Vincular
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </>
        )}

        {isBlocked && !isVerifying && (
          <DialogFooter className="pt-4 mt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} className="w-full">Entendido, cerrar</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}

/* ========================================================================== */
/* 3. COLUMNAS Y ACCIONES DE LA TABLA                                         */
/* ========================================================================== */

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

interface DataTableRowActionsProps<TData> {
  row: Row<TData>
  onDelete?: (id: number | string) => void
}

export function DataTableRowActions<TData>({ row, onDelete }: DataTableRowActionsProps<TData>) {
  const data = row.original as any
  const navigate = useNavigate()

  // Estados para cada modal
  const [isFormatModalOpen, setIsFormatModalOpen] = useState(false)
  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [selectedFormat, setSelectedFormat] = useState<"FA1" | "FA2" | "">("")

  const handleOpenFormat = (format: "FA1" | "FA2" | "") => {
    setSelectedFormat(format)
    setIsFormatModalOpen(true)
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
          <DropdownMenuItem className="cursor-pointer flex items-center" onClick={() => handleOpenFormat("FA1")}>
            <File className="mr-2 h-4 w-4 text-muted-foreground" /> Generar formatos
          </DropdownMenuItem>

          <DropdownMenuItem className="cursor-pointer flex items-center" onClick={() => setIsUserModalOpen(true)}>
            <UserCheck2Icon className="mr-2 h-4 w-4 text-muted-foreground" /> Generar usuario
          </DropdownMenuItem>

          <DropdownMenuSeparator />
          <DropdownMenuItem className="cursor-pointer flex items-center" onClick={() => navigate(`/employee-cat/edit/${data?.id}`)}>
            <Pencil className="mr-2 h-4 w-4 text-muted-foreground" /> Editar empleado
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <FormatGeneratorModal
        isOpen={isFormatModalOpen}
        onClose={() => setIsFormatModalOpen(false)}
        employee={data}
        initialFormat={selectedFormat as "FA1" | "FA2"}
      />

      <UserQuickGeneratorModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
        employee={data}
      />
    </>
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
    accessorKey: "status_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Estatus" />,
    cell: ({ row }) => <div className="text-center w-full">{row.getValue("status_name")}</div>,
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "department_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Departamento" />,
    cell: ({ row }) => <div className="text-center w-full">{row.getValue("department_name")}</div>,
    filterFn: (row, id, value) => value.includes(row.getValue(id)),
  },
  {
    accessorKey: "position_name",
    header: ({ column }) => <DataTableColumnHeader column={column} title="Posición" />,
    cell: ({ row }) => <div className="text-center w-full">{row.getValue("position_name")}</div>,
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