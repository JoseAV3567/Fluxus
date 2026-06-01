"use client"

import { useMemo, useState } from "react"
import {
  Beaker,
  Building2,
  ClipboardList,
  Eye,
  FlaskConical,
  Layers3,
  MoreHorizontal,
  PackageCheck,
  Plus,
  Search,
  User2,
} from "lucide-react"

import { BaseLayout } from "@/components/layouts/base-layout"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { Badge } from "@/components/ui/badge"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type PackageItem = {
  id: number
  name: string
  description: string
  client: string
  clientCode: string
  status: "Activo" | "Inactivo" | "Borrador"
  samples: number
  methods: number
  tests: number
  createdAt: string
  createdBy: string
}

const packages: PackageItem[] = [
  {
    id: 1,
    name: "Paquete rutina sólidos",
    description:
      "Paquete general para producto terminado en presentación sólida.",
    client: "Laboratorios ABC",
    clientCode: "CLI-001",
    status: "Activo",
    samples: 3,
    methods: 5,
    tests: 14,
    createdAt: "26/05/2026",
    createdBy: "José Ángel",
  },

  {
    id: 2,
    name: "Paquete microbiológico",
    description:
      "Configuración para análisis microbiológicos de rutina.",
    client: "Grupo NutriLabs",
    clientCode: "CLI-002",
    status: "Borrador",
    samples: 2,
    methods: 3,
    tests: 8,
    createdAt: "25/05/2026",
    createdBy: "María Fernanda",
  },

  {
    id: 3,
    name: "Paquete fisicoquímico industrial",
    description:
      "Pruebas fisicoquímicas para muestras industriales.",
    client: "Cliente Industrial",
    clientCode: "CLI-003",
    status: "Inactivo",
    samples: 4,
    methods: 6,
    tests: 18,
    createdAt: "22/05/2026",
    createdBy: "Carlos Ruiz",
  },
]

export default function TestPackagesListPage() {
  const [search, setSearch] = useState("")

  const filteredPackages = useMemo(() => {
    return packages.filter((item) =>
      `${item.name} ${item.description} ${item.client} ${item.clientCode} ${item.status} ${item.createdBy}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  }, [search])

  const totalActive = packages.filter(
    (item) => item.status === "Activo"
  ).length

  const totalTests = packages.reduce(
    (total, item) => total + item.tests,
    0
  )

  const totalClients = new Set(
    packages.map((item) => item.client)
  ).size

  const getStatusClassName = (
    status: PackageItem["status"]
  ) => {
    if (status === "Activo") {
      return "border-primary/20 bg-primary/10 text-primary"
    }

    if (status === "Borrador") {
      return "border-yellow-500/20 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
    }

    return "border-muted bg-muted text-muted-foreground"
  }

  return (
    <BaseLayout
      title="Listado de Paquetes"
      description="Consulta y administra los paquetes asignados a clientes."
    >
      <div className="space-y-5 px-6 pb-10">
        {/* RESUMEN */}
        <div className="grid gap-4 md:grid-cols-3">
          {/* ACTIVOS */}
          <Card className="rounded-xl border shadow-sm">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">
                  Paquetes activos
                </p>

                <p className="mt-1 text-3xl font-bold">
                  {totalActive}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <PackageCheck className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          {/* CLIENTES */}
          <Card className="rounded-xl border shadow-sm">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">
                  Clientes asignados
                </p>

                <p className="mt-1 text-3xl font-bold">
                  {totalClients}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Building2 className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>

          {/* PRUEBAS */}
          <Card className="rounded-xl border shadow-sm">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">
                  Pruebas totales
                </p>

                <p className="mt-1 text-3xl font-bold">
                  {totalTests}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FlaskConical className="h-6 w-6" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* LISTADO */}
        <Card className="rounded-xl border shadow-sm">
          <CardHeader className="border-b bg-muted/20">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Layers3 className="h-5 w-5 text-primary" />
                  Paquetes registrados
                </CardTitle>

                <CardDescription>
                  Visualiza la configuración y asignación de
                  paquetes.
                </CardDescription>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative w-full sm:w-80">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <Input
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Buscar paquete..."
                    className="h-10 rounded-lg pl-9"
                  />
                </div>

                <Button className="h-10 rounded-lg">
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo paquete
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 p-5">
            {filteredPackages.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border bg-background p-5 transition-all hover:border-primary/30 hover:shadow-md"
              >
                <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                  {/* INFORMACIÓN */}
                  <div className="min-w-0 flex-1">
                    {/* CABECERA */}
                    <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <div className="h-2 w-2 rounded-full bg-primary" />

                      <div className="flex items-center gap-1">
                        <User2 className="h-3 w-3" />

                        <span className="font-medium">
                          {item.createdBy}
                        </span>
                      </div>

                      <span>•</span>

                      <span>{item.createdAt}</span>
                    </div>

                    {/* TITULO */}
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-lg font-semibold">
                        {item.name}
                      </h3>

                      <Badge
                        variant="outline"
                        className={`rounded-md border ${getStatusClassName(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </Badge>
                    </div>

                    {/* DESCRIPCIÓN */}
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {item.description}
                    </p>

                    {/* BADGES */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge
                        variant="secondary"
                        className="rounded-md"
                      >
                        <Building2 className="mr-1 h-3 w-3" />

                        {item.client}
                      </Badge>

                      <Badge
                        variant="outline"
                        className="rounded-md"
                      >
                        {item.clientCode}
                      </Badge>
                    </div>
                  </div>

                  {/* ESTADÍSTICAS */}
                  <div className="grid grid-cols-3 gap-3 xl:w-[340px]">
                    <div className="rounded-lg border bg-muted/20 p-3 text-center">
                      <Layers3 className="mx-auto h-4 w-4 text-muted-foreground" />

                      <p className="mt-1 text-lg font-bold">
                        {item.samples}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Muestras
                      </p>
                    </div>

                    <div className="rounded-lg border bg-muted/20 p-3 text-center">
                      <Beaker className="mx-auto h-4 w-4 text-muted-foreground" />

                      <p className="mt-1 text-lg font-bold">
                        {item.methods}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Métodos
                      </p>
                    </div>

                    <div className="rounded-lg border bg-muted/20 p-3 text-center">
                      <FlaskConical className="mx-auto h-4 w-4 text-muted-foreground" />

                      <p className="mt-1 text-lg font-bold">
                        {item.tests}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Pruebas
                      </p>
                    </div>
                  </div>

                  {/* ACCIONES */}
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      className="h-9 rounded-lg"
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Ver detalle
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 rounded-lg"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent
                        align="end"
                        className="rounded-lg"
                      >
                        <DropdownMenuItem>
                          Editar paquete
                        </DropdownMenuItem>

                        <DropdownMenuItem>
                          Duplicar paquete
                        </DropdownMenuItem>

                        <DropdownMenuItem>
                          Ver historial
                        </DropdownMenuItem>

                        <DropdownMenuItem className="text-destructive">
                          Desactivar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            ))}

            {filteredPackages.length === 0 && (
              <div className="rounded-xl border border-dashed p-10 text-center">
                <ClipboardList className="mx-auto mb-3 h-9 w-9 text-muted-foreground" />

                <p className="font-medium">
                  No se encontraron paquetes
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  Intenta buscar por nombre, cliente o creador.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </BaseLayout>
  )
}