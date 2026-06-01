"use client"

import { useState } from "react"
import type { Table as TanStackTable } from "@tanstack/react-table"
import { X, Settings2, Plus, Search, FileText, Loader2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { FormInput } from "@/components/ui/input"

// <-- IMPORTA EL HOOK DESDE TU ARCHIVO APISLICE -->
import { useLazyDownloadReportByDateQuery } from "@/services/sample-reception.services"

// <-- MODAL PARA GENERAR BITÁCORA GLOBAL -->

const logFormatSchema = z.object({
  startDate: z.string({ required_error: "Requerido" }).min(1, "Selecciona una fecha de inicio"),
  endDate: z.string({ required_error: "Requerido" }).min(1, "Selecciona una fecha final"),
}).refine((data) => {
  if (!data.startDate || !data.endDate) return true;
  return new Date(data.startDate) <= new Date(data.endDate);
}, {
  message: "La fecha final debe ser mayor o igual a la inicial",
  path: ["endDate"],
});

type LogFormatFormValues = z.infer<typeof logFormatSchema>

interface GenerateLogFormatModalProps {
  isOpen: boolean
  onClose: () => void
}

export function GenerateLogFormatModal({ isOpen, onClose }: GenerateLogFormatModalProps) {
  const form = useForm<LogFormatFormValues>({
    resolver: zodResolver(logFormatSchema),
    defaultValues: {
      startDate: "",
      endDate: "",
    },
  })

  // <-- INICIALIZAMOS EL HOOK PARA LA DESCARGA -->
  const [triggerDownload, { isLoading }] = useLazyDownloadReportByDateQuery()

  const onSubmit = async (values: LogFormatFormValues) => {
    try {
      // <-- LLAMAMOS A LA API -->
      const response = await triggerDownload({
        start_date: values.startDate,
        end_date: values.endDate,
      }).unwrap()

      console.log("Respuesta de la descarga:", response) // <-- DEPURACIÓN: Revisa qué imprime esto en consola

      // <-- DEPENDIENDO DE TU CONFIGURACIÓN, EL BLOB PUEDE VENIR DIRECTO O EN .data -->
      const blob = response instanceof Blob ? response : response?.data || response;

      // <-- VERIFICAMOS QUE REALMENTE SEA UN ARCHIVO -->
      if (!(blob instanceof Blob)) {
        console.error("Error: La respuesta de la API no es un archivo Blob válido.", blob)
        // <-- Si ves este error en consola, tu apiSlice no está respetando el responseType: "blob" -->
        return
      }

      // <-- CREAMOS LA DESCARGA -->
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", `FA3-GT.061-J_Del_${values.startDate}_al_${values.endDate}.xlsx`)

      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)
      window.URL.revokeObjectURL(url)

      onClose()
      form.reset()
    } catch (error) {
      console.error("Error al generar el documento:", error)
    }
  }
  const handleOpenChange = (open: boolean) => {
    if (!open && !isLoading) { // <-- EVITAMOS CERRAR SI ESTÁ CARGANDO -->
      form.reset()
      onClose()
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[450px] p-6 gap-0">
        <DialogHeader className="mb-6 text-left">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <FileText className="h-5 w-5 text-black dark:text-white" />
            Descargar Bitácora
          </DialogTitle>
          <DialogDescription className="text-sm mt-1.5 text-muted-foreground">
            Selecciona el periodo para generar la bitácora general de recepción de muestras.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormInput
                control={form.control}
                name="startDate"
                label="Fecha de Inicio *"
                type="date"
                disabled={isLoading} // {/* <-- DESHABILITAMOS MIENTRAS CARGA --> */}
              />
              <FormInput
                control={form.control}
                name="endDate"
                label="Fecha Final *"
                type="date"
                disabled={isLoading} // {/* <-- DESHABILITAMOS MIENTRAS CARGA --> */}
              />
            </div>

            <DialogFooter className="flex flex-row justify-end gap-3 pt-6 pb-2 border-t mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                className="font-medium shadow-sm"
                disabled={isLoading} // {/* <-- DESHABILITAMOS MIENTRAS CARGA --> */}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="bg-black hover:bg-zinc-800 text-white dark:bg-white dark:text-black dark:hover:bg-zinc-200 font-medium shadow-sm"
                disabled={isLoading} // {/* <-- DESHABILITAMOS MIENTRAS CARGA --> */}
              >
                {/* <-- CAMBIAMOS EL ICONO SI ESTÁ CARGANDO --> */}
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <FileText className="mr-2 h-4 w-4" />
                )}
                {isLoading ? "Generando..." : "Generar Documento"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

// <-- COMPONENTE DE FILTROS -->

export interface DataTableFiltersProps<TData> {
  table: TanStackTable<TData>
  onAddRecord?: (data: any) => void
  setFilter: React.Dispatch<React.SetStateAction<{ page: number; page_size: number; search: string }>>
  currentSearch: string
}

export function DataTableFilters<TData>({ table, onAddRecord, setFilter, currentSearch }: DataTableFiltersProps<TData>) {
  const navigate = useNavigate()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const isFiltered = currentSearch.length > 0

  const handleSearchChange = (value: string) => {
    setFilter(prev => ({
      ...prev,
      search: value.toUpperCase(),
      page: 1
    }))
  }

  const handleClearFilters = () => {
    setFilter(prev => ({
      ...prev,
      search: "",
      page: 1
    }))
  }

  return (
    <>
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

        <div className="flex items-center space-x-2">
          {/* <-- BOTÓN PARA ABRIR MODAL DE DESCARGA --> */}
          <Button
            variant="outline"
            size="sm"
            className="cursor-pointer text-black dark:text-white"
            onClick={() => setIsModalOpen(true)}
          >
            <FileText className="w-4 h-4 mr-2" /> Descargar Bitácora
          </Button>

          {/* <-- BOTÓN COLUMNAS --> */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="hidden h-8 lg:flex cursor-pointer">
                <Settings2 className="mr-2 h-4 w-4" /> Columnas
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[150px]">
              <DropdownMenuLabel>Alternar columnas</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {table.getAllColumns()
                .filter((column) => typeof column.accessorFn !== "undefined" && column.getCanHide())
                .map((column) => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    className="uppercase cursor-pointer"
                    checked={column.getIsVisible()}
                    onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* <-- BOTÓN AGREGAR --> */}
          <Button variant="default" size="sm" className="cursor-pointer" onClick={() => navigate("/reception-samples/add")}>
            <Plus className="w-4 h-4 mr-2" /> Agregar
          </Button>
        </div>
      </div>

      <GenerateLogFormatModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}