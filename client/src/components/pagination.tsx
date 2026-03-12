"use client"

import type { Table as TanStackTable } from "@tanstack/react-table"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export interface PaginationData {
  next_page: string | null;
  previous_page: string | null;
  count: number;
  current_page: number;
  end_page: number;
}

export interface DataTablePaginationProps<TData> {
  table?: TanStackTable<TData>
  pagination?: PaginationData
  setFilter: React.Dispatch<React.SetStateAction<any>>
  page_size: number
}

export function DataTablePagination<TData>({ table, pagination, setFilter, page_size }: DataTablePaginationProps<TData>) {
  const currentPage = pagination?.current_page || 1
  const totalPages = pagination?.end_page || 1
  const canPreviousPage = currentPage > 1
  const canNextPage = currentPage < totalPages

  const updatepage_size = (newSize: number) => {
    setFilter((prev: any) => ({ ...prev, page_size: newSize, page: 1 }))
  }

  const updatePage = (newPage: number) => {
    setFilter((prev: any) => ({ ...prev, page: newPage }))
  }

  return (
    <div className="flex items-center justify-between px-2">
      <div className="flex-1 text-sm text-muted-foreground">
        {table && (
          <>{table.getFilteredSelectedRowModel().rows?.length} de {table.getFilteredRowModel().rows?.length} fila(s) seleccionada(s).</>
        )}
      </div>
      <div className="flex items-center space-x-6 lg:space-x-8">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium">Filas por página</p>
          <Select value={`${page_size}`} onValueChange={(value) => updatepage_size(Number(value))}>
            <SelectTrigger className="h-8 w-[70px] cursor-pointer">
              <SelectValue placeholder={`${page_size}`} />
            </SelectTrigger>
            <SelectContent side="top">
              {[10, 20, 30, 40, 50].map((size) => (
                <SelectItem key={size} value={`${size}`} className="cursor-pointer">
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex w-25 items-center justify-center text-sm font-medium">
          Página {currentPage} de {totalPages}
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" className="hidden h-8 w-8 p-0 lg:flex cursor-pointer disabled:cursor-not-allowed" onClick={() => updatePage(1)} disabled={!canPreviousPage}>
            <span className="sr-only">Ir a la primera página</span>
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="h-8 w-8 p-0 cursor-pointer disabled:cursor-not-allowed" onClick={() => updatePage(currentPage - 1)} disabled={!canPreviousPage}>
            <span className="sr-only">Ir a la página anterior</span>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="h-8 w-8 p-0 cursor-pointer disabled:cursor-not-allowed" onClick={() => updatePage(currentPage + 1)} disabled={!canNextPage}>
            <span className="sr-only">Ir a la página siguiente</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" className="hidden h-8 w-8 p-0 lg:flex cursor-pointer disabled:cursor-not-allowed" onClick={() => updatePage(totalPages)} disabled={!canNextPage}>
            <span className="sr-only">Ir a la última página</span>
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}