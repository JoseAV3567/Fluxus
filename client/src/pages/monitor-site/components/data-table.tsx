"use client"

import * as React from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
  type SensorDescriptor,
  type SensorOptions,
} from "@dnd-kit/core"
import { restrictToVerticalAxis } from "@dnd-kit/modifiers"
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CircleCheckBig,
  EllipsisVertical,
  GripVertical,
  Columns2,
  Loader,
  Calendar,
  Download,
  Info,
} from "lucide-react"
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type Row,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { z } from "zod"

import { schema } from "../schemas/task-schema"
import { useIsMobile } from "@/hooks/use-mobile"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
} from "@/components/ui/tabs"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

// --- COMPONENTES AUXILIARES ---

function DragHandle({ id }: { id: string | number }) {
  const { attributes, listeners } = useSortable({ id })

  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="text-muted-foreground size-7 hover:bg-transparent cursor-move"
    >
      <GripVertical className="text-muted-foreground size-3" />
      <span className="sr-only">Drag to reorder</span>
    </Button>
  )
}

// --- COLUMNAS ESTÁTICAS ---
const dragColumn: ColumnDef<any> = {
  id: "drag",
  header: () => null,
  cell: ({ row }) => <DragHandle id={row.original.id} />,
  size: 40,
  enableHiding: false,
}

const selectColumn: ColumnDef<any> = {
  id: "select",
  header: ({ table }) => (
    <div className="flex items-center justify-center">
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    </div>
  ),
  cell: ({ row }) => (
    <div className="flex items-center justify-center">
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    </div>
  ),
  enableSorting: false,
  enableHiding: false,
  size: 40,
}

const actionsColumn: ColumnDef<any> = {
  id: "actions",
  cell: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="data-[state=open]:bg-muted text-muted-foreground flex size-8 cursor-pointer"
          size="icon"
        >
          <EllipsisVertical />
          <span className="sr-only">Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-32">
        <DropdownMenuItem>Edit</DropdownMenuItem>
        <DropdownMenuItem>Make a copy</DropdownMenuItem>
        <DropdownMenuItem>Favorite</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  enableHiding: false,
}

const customRenderers: Record<string, ColumnDef<any>["cell"]> = {
  header: ({ row }) => <TableCellViewer item={row.original} />,
  type: ({ row }) => (
    <div className="w-32">
      <Badge variant="outline" className="text-muted-foreground px-1.5">
        {row.original.type}
      </Badge>
    </div>
  ),
  status: ({ row }) => (
    <Badge variant="outline" className="text-muted-foreground px-1.5">
      {row.original.status === "Done" ? (
        <CircleCheckBig className="text-green-500 dark:text-green-400 size-3 mr-1" />
      ) : (
        <Loader className="size-3 mr-1 animate-spin" />
      )}
      {row.original.status}
    </Badge>
  ),
  target: ({ row }) => (
    <form onSubmit={(e) => e.preventDefault()}>
      <Input
        className="hover:bg-input/30 focus-visible:bg-background dark:hover:bg-input/30 dark:focus-visible:bg-input/30 h-8 w-16 border-transparent bg-transparent shadow-none focus-visible:border dark:bg-transparent"
        defaultValue={row.original.target}
      />
    </form>
  ),
  limit: ({ row }) => (
    <form onSubmit={(e) => e.preventDefault()}>
      <Input
        className="hover:bg-input/30 focus-visible:bg-background dark:hover:bg-input/30 dark:focus-visible:bg-input/30 h-8 w-16 border-transparent bg-transparent shadow-none focus-visible:border dark:bg-transparent"
        defaultValue={row.original.limit}
      />
    </form>
  ),
  reviewer: ({ row }) => {
    const isAssigned = row.original.reviewer !== "Assign reviewer"
    if (isAssigned) return row.original.reviewer
    return (
      <Select>
        <SelectTrigger className="w-38 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate cursor-pointer" size="sm">
          <SelectValue placeholder="Assign reviewer" />
        </SelectTrigger>
        <SelectContent align="end">
          <SelectItem value="Eddie Lake">Eddie Lake</SelectItem>
          <SelectItem value="Jamik Tashpulatov">Jamik Tashpulatov</SelectItem>
        </SelectContent>
      </Select>
    )
  },
}

function DraggableRow({ row }: { row: Row<any> }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id,
  })

  return (
    <TableRow
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      ref={setNodeRef}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  )
}

// --- SUB-COMPONENTE TABLE CONTENT ---
interface TableContentProps {
  currentTable: ReturnType<typeof useReactTable<any>>
  currentDataIds: UniqueIdentifier[]
  handleCurrentDragEnd: (event: DragEndEvent) => void
  sensors: SensorDescriptor<SensorOptions>[]
  sortableId: string
  enableSelection: boolean
}

function TableContent({
  currentTable,
  currentDataIds,
  handleCurrentDragEnd,
  sensors,
  sortableId,
  enableSelection
}: TableContentProps) {

  const handlePageChange = (e: React.MouseEvent, action: () => void) => {
    e.preventDefault();
    action();
  };

  return (
    <>
      <div className="overflow-hidden rounded-lg border">
        <DndContext
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={handleCurrentDragEnd}
          sensors={sensors}
          id={sortableId}
        >
          <Table>
            <TableHeader className="bg-muted sticky top-0 z-10">
              {currentTable.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} colSpan={header.colSpan}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className="**:data-[slot=table-cell]:first:w-8">
              {currentTable.getRowModel().rows?.length ? (
                <SortableContext
                  items={currentDataIds}
                  strategy={verticalListSortingStrategy}
                >
                  {currentTable.getRowModel().rows.map((row) => (
                    <DraggableRow key={row.id} row={row} />
                  ))}
                </SortableContext>
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={currentTable.getAllColumns().length}
                    className="h-24 text-center"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>
      <div className="flex items-center justify-between px-4">
        {enableSelection ? (
          <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
            {currentTable.getFilteredSelectedRowModel().rows.length} of{" "}
            {currentTable.getFilteredRowModel().rows.length} row(s) selected.
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <div className="flex w-full items-center gap-8 lg:w-fit">
          <div className="hidden items-center gap-2 lg:flex">
            <Label htmlFor="rows-per-page" className="text-sm font-medium">
              Rows per page
            </Label>
            <Select
              value={`${currentTable.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                currentTable.setPageSize(Number(value))
              }}
            >
              <SelectTrigger size="sm" className="w-20 cursor-pointer" id="rows-per-page">
                <SelectValue
                  placeholder={currentTable.getState().pagination.pageSize}
                />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-fit items-center justify-center text-sm font-medium">
            Page {currentTable.getState().pagination.pageIndex + 1} of{" "}
            {currentTable.getPageCount()}
          </div>
          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex cursor-pointer"
              onClick={(e) => handlePageChange(e, () => currentTable.setPageIndex(0))}
              disabled={!currentTable.getCanPreviousPage()}
            >
              <span className="sr-only">Go to first page</span>
              <ChevronsLeft />
            </Button>
            <Button
              variant="outline"
              className="size-8 cursor-pointer"
              size="icon"
              onClick={(e) => handlePageChange(e, () => currentTable.previousPage())}
              disabled={!currentTable.getCanPreviousPage()}
            >
              <span className="sr-only">Go to previous page</span>
              <ChevronLeft />
            </Button>
            <Button
              variant="outline"
              className="size-8 cursor-pointer"
              size="icon"
              onClick={(e) => handlePageChange(e, () => currentTable.nextPage())}
              disabled={!currentTable.getCanNextPage()}
            >
              <span className="sr-only">Go to next page</span>
              <ChevronRight />
            </Button>
            <Button
              variant="outline"
              className="hidden size-8 lg:flex cursor-pointer"
              size="icon"
              onClick={(e) => handlePageChange(e, () => currentTable.setPageIndex(currentTable.getPageCount() - 1))}
              disabled={!currentTable.getCanNextPage()}
            >
              <span className="sr-only">Go to last page</span>
              <ChevronsRight />
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}

type ViewType = "outline" | "past-performance" | "key-personnel" | "focus-documents"

interface DataTableProps {
  data: any[]
  pastPerformanceData?: any[]
  keyPersonnelData?: any[]
  focusDocumentsData?: any[]
  defaultView?: ViewType
  viewTitles?: {
    outline?: string
    pastPerformance?: string
    keyPersonnel?: string
    focusDocuments?: string
  }
  enableSelection?: boolean
  enableActions?: boolean
  enableAddSection?: boolean
  storageKey?: string
  startDate?: string
  endDate?: string
  onDateChange?: (start: string, end: string) => void
  onDownloadExcel?: () => void
  isDownloading?: boolean
}

export function DataTable({
  data: initialData,
  pastPerformanceData = [],
  keyPersonnelData = [],
  focusDocumentsData = [],
  defaultView = "outline",
  viewTitles = {},
  enableSelection = true,
  enableActions = true,
  enableAddSection = true,
  storageKey = "data-table-visibility",
  startDate = "",
  endDate = "",
  onDateChange,
  onDownloadExcel,
  isDownloading = false,
}: DataTableProps) {

  const titles = {
    outline: viewTitles.outline || "Outline",
    pastPerformance: viewTitles.pastPerformance || "Past Performance",
    keyPersonnel: viewTitles.keyPersonnel || "Key Personnel",
    focusDocuments: viewTitles.focusDocuments || "Focus Documents",
  }

  const [data, setData] = React.useState(() => initialData)
  const [pastPerformance, setPastPerformance] = React.useState(() => pastPerformanceData)
  const [keyPersonnel, setKeyPersonnel] = React.useState(() => keyPersonnelData)
  const [focusDocuments, setFocusDocuments] = React.useState(() => focusDocumentsData)

  const [rowSelection, setRowSelection] = React.useState({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })

  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(storageKey)
        return saved ? JSON.parse(saved) : {}
      } catch (e) {
        return {}
      }
    }
    return {}
  })

  React.useEffect(() => {
    setData(initialData)
  }, [initialData])

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(storageKey, JSON.stringify(columnVisibility))
    }
  }, [columnVisibility, storageKey])

  const [activeTab, setActiveTab] = React.useState<string>(defaultView)

  const sortableId = React.useId()
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  )

  const getDynamicColumns = React.useCallback((tableData: any[]) => {
    const startColumns = [dragColumn]
    if (enableSelection) {
      startColumns.push(selectColumn)
    }

    const endColumns = []
    if (enableActions) {
      endColumns.push(actionsColumn)
    }

    if (!tableData || tableData.length === 0) {
      return [...startColumns, ...endColumns];
    }

    const keys = Object.keys(tableData[0]);

    const generatedColumns = keys.map((key) => {
      if (key === 'id') return null;

      const renderFn = customRenderers[key];

      return {
        accessorKey: key,
        header: key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase()),
        cell: renderFn
          ? renderFn
          : ({ row }: any) => <div>{row.getValue(key)}</div>,
        enableHiding: true,
      }
    }).filter(Boolean) as ColumnDef<any>[];

    return [...startColumns, ...generatedColumns, ...endColumns];
  }, [enableSelection, enableActions]);

  const columns = React.useMemo(() => getDynamicColumns(data), [data, getDynamicColumns]);
  const pastPerformanceColumns = React.useMemo(() => getDynamicColumns(pastPerformance), [pastPerformance, getDynamicColumns]);
  const keyPersonnelColumns = React.useMemo(() => getDynamicColumns(keyPersonnel), [keyPersonnel, getDynamicColumns]);
  const focusDocumentsColumns = React.useMemo(() => getDynamicColumns(focusDocuments), [focusDocuments, getDynamicColumns]);

  const dataIds = React.useMemo<UniqueIdentifier[]>(() => data?.map(({ id }) => id) || [], [data])
  const pastPerformanceIds = React.useMemo<UniqueIdentifier[]>(() => pastPerformance?.map(({ id }) => id) || [], [pastPerformance])
  const keyPersonnelIds = React.useMemo<UniqueIdentifier[]>(() => keyPersonnel?.map(({ id }) => id) || [], [keyPersonnel])
  const focusDocumentsIds = React.useMemo<UniqueIdentifier[]>(() => focusDocuments?.map(({ id }) => id) || [], [focusDocuments])

  const baseTableConfig = {
    state: { sorting, columnVisibility, rowSelection, columnFilters, pagination },
    getRowId: (row: any) => row.id?.toString() || Math.random().toString(),
    enableRowSelection: enableSelection,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  }

  const table = useReactTable({ ...baseTableConfig, data: data, columns });
  const pastPerformanceTable = useReactTable({ ...baseTableConfig, data: pastPerformance, columns: pastPerformanceColumns });
  const keyPersonnelTable = useReactTable({ ...baseTableConfig, data: keyPersonnel, columns: keyPersonnelColumns });
  const focusDocumentsTable = useReactTable({ ...baseTableConfig, data: focusDocuments, columns: focusDocumentsColumns });

  const createDragHandler = (ids: UniqueIdentifier[], setFn: React.Dispatch<React.SetStateAction<any[]>>) => (event: DragEndEvent) => {
    const { active, over } = event
    if (active && over && active.id !== over.id) {
      setFn((prevData) => {
        const oldIndex = ids.indexOf(active.id)
        const newIndex = ids.indexOf(over.id)
        return arrayMove(prevData, oldIndex, newIndex)
      })
    }
  }

  const tabConfig = [
    {
      id: "outline",
      label: titles.outline,
      tableInstance: table,
      dataIds: dataIds,
      handler: createDragHandler(dataIds, setData),
      count: data.length,
      hasData: data.length > 0
    },
  ]

  const currentViewConfig = tabConfig.find(t => t.id === activeTab) || tabConfig[0]
  const currentTable = currentViewConfig.tableInstance

  const isDownloadEnabled = React.useMemo(() => {
    if (!startDate || !endDate) return false;

    const start = new Date(startDate);
    const end = new Date(endDate);

    const diffInTime = end.getTime() - start.getTime();
    const diffInDays = Math.round(diffInTime / (1000 * 3600 * 24)) + 1;

    return diffInDays >= 16;
  }, [startDate, endDate]);

  return (
    <Tabs
      defaultValue={defaultView}
      value={activeTab}
      onValueChange={setActiveTab}
      className="w-full flex-col justify-start gap-6 mt-4"
    >
      <div className="flex items-center justify-between px-4 lg:px-6 flex-wrap gap-3">

        <div className="flex items-center gap-2 ml-auto">

          {/* --- GRUPO: BOTÓN DESCARGAR EXCEL Y POPOVER DE INFORMACIÓN --- */}
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              className="cursor-pointer"
              disabled={!isDownloadEnabled || isDownloading}
              onClick={onDownloadExcel}
            >
              {isDownloading ? (
                <Loader className="mr-2 size-4 animate-spin" />
              ) : (
                <Download className="mr-2 size-4" />
              )}
              <span className="hidden lg:inline">
                {isDownloading ? "Descargando..." : "Descargar Excel"}
              </span>
              <span className="lg:hidden">
                {isDownloading ? "..." : "Excel"}
              </span>
            </Button>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 cursor-pointer"
                >
                  <Info className="size-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 text-sm font-medium">
                Debes seleccionar un rango de fechas de <strong className="text-blue-600 dark:text-blue-400">al menos 16 días</strong> para habilitar la descarga del reporte.
              </PopoverContent>
            </Popover>
          </div>

          {/* --- FILTRO DE FECHAS --- */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="cursor-pointer">
                <Calendar className="mr-2 size-4" />
                <span className="hidden lg:inline">
                  {startDate && endDate
                    ? `${startDate} - ${endDate}`
                    : startDate
                      ? `Desde: ${startDate}`
                      : endDate
                        ? `Hasta: ${endDate}`
                        : "Filter Dates"}
                </span>
                <span className="lg:hidden">Dates</span>
                <ChevronDown className="ml-2 size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="cursor-pointer">
                  <Columns2 className="mr-2 size-4" />
                  <span className="hidden lg:inline">Customize Columns</span>
                  <span className="lg:hidden">Columns</span>
                  <ChevronDown className="ml-2 size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {currentTable.getAllColumns().filter(col => typeof col.accessorFn !== "undefined" && col.getCanHide())
                  .map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize cursor-pointer"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) => column.toggleVisibility(!!value)}
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenuContent align="end" className="w-56 p-3">
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="start-date" className="text-xs">Start Date</Label>
                  <Input
                    id="start-date"
                    type="date"
                    className="h-8 text-sm"
                    value={startDate}
                    onChange={(e) => onDateChange?.(e.target.value, endDate)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="end-date" className="text-xs">End Date</Label>
                  <Input
                    id="end-date"
                    type="date"
                    className="h-8 text-sm"
                    value={endDate}
                    onChange={(e) => onDateChange?.(startDate, e.target.value)}
                  />
                </div>
                {(startDate || endDate) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDateChange?.("", "")}
                    className="mt-1 h-8 w-full text-xs text-muted-foreground cursor-pointer"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

        </div>
      </div>

      {tabConfig.map((view) => (
        <TabsContent key={view.id} value={view.id} className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
          <TableContent
            currentTable={view.tableInstance}
            currentDataIds={view.dataIds}
            handleCurrentDragEnd={view.handler}
            sensors={sensors}
            sortableId={sortableId}
            enableSelection={enableSelection}
          />
        </TabsContent>
      ))}
    </Tabs>
  )
}

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
]

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "var(--primary)",
  },
  mobile: {
    label: "Mobile",
    color: "var(--primary)",
  },
} satisfies ChartConfig

function TableCellViewer({ item }: { item: z.infer<typeof schema> }) {
  const isMobile = useIsMobile()

  return (
    <Drawer direction={isMobile ? "bottom" : "right"}>
      <DrawerTrigger asChild>
        <Button variant="link" className="text-foreground w-fit px-0 text-left cursor-pointer">
          {item.header}
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="gap-1">
          <DrawerTitle>{item.header}</DrawerTitle>
          <DrawerDescription>
            Showing total visitors for the last 6 months
          </DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
          {!isMobile && (
            <>
              <ChartContainer config={chartConfig}>
                <AreaChart
                  accessibilityLayer
                  data={chartData}
                  margin={{
                    left: 0,
                    right: 10,
                  }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => value.slice(0, 3)}
                    hide
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Area
                    dataKey="mobile"
                    type="natural"
                    fill="var(--color-mobile)"
                    fillOpacity={0.6}
                    stroke="var(--color-mobile)"
                    stackId="a"
                  />
                  <Area
                    dataKey="desktop"
                    type="natural"
                    fill="var(--color-desktop)"
                    fillOpacity={0.4}
                    stroke="var(--color-desktop)"
                    stackId="a"
                  />
                </AreaChart>
              </ChartContainer>
              <Separator />
            </>
          )}
          <form className="flex flex-col gap-4">
            <div className="flex flex-col gap-3">
              <Label htmlFor="header">Header</Label>
              <Input id="header" defaultValue={item.header} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-3">
                <Label htmlFor="type">Type</Label>
                <Select defaultValue={item.type}>
                  <SelectTrigger id="type" className="w-full cursor-pointer">
                    <SelectValue placeholder="Select a type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Table of Contents">
                      Table of Contents
                    </SelectItem>
                    <SelectItem value="Executive Summary">
                      Executive Summary
                    </SelectItem>
                    <SelectItem value="Technical Approach">
                      Technical Approach
                    </SelectItem>
                    <SelectItem value="Design">Design</SelectItem>
                    <SelectItem value="Capabilities">Capabilities</SelectItem>
                    <SelectItem value="Focus Documents">
                      Focus Documents
                    </SelectItem>
                    <SelectItem value="Narrative">Narrative</SelectItem>
                    <SelectItem value="Cover Page">Cover Page</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="status">Status</Label>
                <Select defaultValue={item.status}>
                  <SelectTrigger id="status" className="w-full cursor-pointer">
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Done">Done</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Not Started">Not Started</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-3">
                <Label htmlFor="target">Target</Label>
                <Input id="target" defaultValue={item.target} />
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="limit">Limit</Label>
                <Input id="limit" defaultValue={item.limit} />
              </div>
            </div>
          </form>
        </div>
        <DrawerFooter>
          <Button className="cursor-pointer">Submit</Button>
          <DrawerClose asChild>
            <Button variant="outline" className="cursor-pointer">Done</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}