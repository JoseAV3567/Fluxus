import { useState, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import {
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  type PaginationState,
  type OnChangeFn,
  flexRender,
  getCoreRowModel,
  getFacetedUniqueValues, // <--- 1. Agregamos esto aquí
  useReactTable,
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { type User, getColumns } from "./columns-tablet" 
import { DataTableToolbar, type FilterOption } from "./data-table-toolbar"
import { DataTablePagination } from "./data-table-pagination"

interface DataTableProps {
  users: User[]
  pageCount: number
  pagination: PaginationState
  isLoading?: boolean
  onPaginationChange: OnChangeFn<PaginationState>
  columnFilters: ColumnFiltersState
  onColumnFiltersChange: OnChangeFn<ColumnFiltersState>
  globalFilter: string
  onGlobalFilterChange: OnChangeFn<string> 
  onDeleteUser?: (id: number) => void
  onAddUser?: (userData: any) => void
  onResetPassword?: (id: number) => void                        
  onRestoreHistory?: (userId: number, historyId: number) => void  
  roleOptions?: FilterOption[]
  permissionOptions?: FilterOption[]
  statusOptions?: FilterOption[]
  userPermissions: string[] 
}

export function DataTable({
  users,
  pageCount,
  pagination,
  isLoading,
  onPaginationChange,
  columnFilters,
  onColumnFiltersChange,
  globalFilter,
  onGlobalFilterChange,
  onDeleteUser,
  onAddUser,
  onResetPassword,   
  onRestoreHistory,  
  roleOptions = [],
  permissionOptions = [],
  statusOptions = [],
  userPermissions 
}: DataTableProps) {
  const navigate = useNavigate() 
  const [sorting, setSorting] = useState<SortingState>([])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = useState({})

  const tableData = useMemo(() => users, [users])

  const columns = useMemo(
    () => getColumns({ navigate, onDeleteUser, onResetPassword, onRestoreHistory, userPermissions }),
    [navigate, onDeleteUser, onResetPassword, onRestoreHistory, userPermissions] 
  )

  const table = useReactTable({
    data: tableData,
    columns,
    pageCount: pageCount ?? -1,
    manualPagination: true,
    manualFiltering: true, 
    onPaginationChange,
    onColumnFiltersChange,
    onGlobalFilterChange, 
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(), // <--- 2. Lo activamos aquí
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters, 
      columnVisibility,
      rowSelection,
      globalFilter,  
      pagination,    
    },
  })

  return (
    <div className="w-full space-y-4">
      <DataTableToolbar 
        table={table} 
        globalFilter={globalFilter} 
        setGlobalFilter={onGlobalFilterChange} 
        onAddUser={onAddUser}
        roleOptions={roleOptions}
        permissionOptions={permissionOptions}
        statusOptions={statusOptions}
      />
      <div className="rounded-md border bg-white dark:bg-zinc-950 transition-colors">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={columns.length} className="h-24 text-center">Cargando...</TableCell></TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow><TableCell colSpan={columns.length} className="h-24 text-center">Sin resultados.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination table={table} />
    </div>
  )
}