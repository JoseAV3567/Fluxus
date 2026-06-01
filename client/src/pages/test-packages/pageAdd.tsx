"use client"

import { useMemo, useState } from "react"
import {
  Beaker,
  Building2,
  Check,
  ClipboardList,
  FlaskConical,
  Layers3,
  PackagePlus,
  Plus,
  Search,
  Trash2,
  User2,
  X,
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
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"

type ClientItem = {
  id: number
  name: string
  code: string
  type: string
}

type TestItem = {
  id: number
  name: string
  type: string
  area: string
  range: string
}

type ReferenceMethodItem = {
  id: number
  name: string
  code: string
  reference: string
  methodType: string
  validity: string
  tests: TestItem[]
}

type SampleItem = {
  id: number
  code: string
  name: string
  matrix: string
}

type AssignedSample = {
  sample: SampleItem
  methods: ReferenceMethodItem[]
  removedTestIdsByMethod: Record<number, number[]>
}

const availableClients: ClientItem[] = [
  {
    id: 1,
    name: "Laboratorios ABC",
    code: "CLI-001",
    type: "Farmacéutico",
  },
  {
    id: 2,
    name: "Grupo NutriLabs",
    code: "CLI-002",
    type: "Alimentos",
  },
  {
    id: 3,
    name: "Cliente Industrial",
    code: "CLI-003",
    type: "Industrial",
  },
]

const availableSamples: SampleItem[] = [
  {
    id: 1,
    code: "M-001",
    name: "Agua purificada",
    matrix: "Líquida",
  },
  {
    id: 2,
    code: "M-002",
    name: "Producto terminado",
    matrix: "Tableta",
  },
]

const availableMethods: ReferenceMethodItem[] = [
  {
    id: 1,
    name: "Método FQ General",
    code: "MFQ-001",
    reference: "FEUM",
    methodType: "Fisicoquímico",
    validity: "Vigente",
    tests: [
      {
        id: 1,
        name: "pH",
        type: "Fisicoquímica",
        area: "Laboratorio FQ",
        range: "5.0 - 7.5",
      },
      {
        id: 2,
        name: "Humedad residual",
        type: "Fisicoquímica",
        area: "Laboratorio FQ",
        range: "≤ 5%",
      },
    ],
  },
  {
    id: 2,
    name: "Método Microbiológico",
    code: "MMB-002",
    reference: "NOM-059",
    methodType: "Microbiológico",
    validity: "Vigente",
    tests: [
      {
        id: 3,
        name: "Recuento microbiológico",
        type: "Microbiología",
        area: "Microbiología",
        range: "≤ 1000 UFC/g",
      },
      {
        id: 4,
        name: "Identificación",
        type: "Cualitativa",
        area: "Microbiología",
        range: "Cumple / No cumple",
      },
    ],
  },
]

export default function TestPackagesPage() {
  const [packageName, setPackageName] = useState("")
  const [description, setDescription] = useState("")

  const [clientSearch, setClientSearch] = useState("")
  const [sampleSearch, setSampleSearch] = useState("")
  const [methodSearch, setMethodSearch] = useState("")

  const [selectedClient, setSelectedClient] = useState<ClientItem | null>(null)
  const [selectedSampleId, setSelectedSampleId] = useState<number | null>(null)
  const [assignedSamples, setAssignedSamples] = useState<AssignedSample[]>([])

  const filteredClients = useMemo(() => {
    return availableClients.filter((client) =>
      `${client.name} ${client.code} ${client.type}`
        .toLowerCase()
        .includes(clientSearch.toLowerCase())
    )
  }, [clientSearch])

  const filteredSamples = useMemo(() => {
    return availableSamples.filter((sample) =>
      `${sample.name} ${sample.code} ${sample.matrix}`
        .toLowerCase()
        .includes(sampleSearch.toLowerCase())
    )
  }, [sampleSearch])

  const filteredMethods = useMemo(() => {
    return availableMethods.filter((method) =>
      `${method.name} ${method.code} ${method.reference} ${method.methodType}`
        .toLowerCase()
        .includes(methodSearch.toLowerCase())
    )
  }, [methodSearch])

  const selectedSample = useMemo(() => {
    return assignedSamples.find((item) => item.sample.id === selectedSampleId)
  }, [assignedSamples, selectedSampleId])

  const totalMethods = useMemo(() => {
    return assignedSamples.reduce((total, item) => total + item.methods.length, 0)
  }, [assignedSamples])

  const totalFinalTests = useMemo(() => {
    return assignedSamples.reduce((sampleTotal, assignedSample) => {
      const testsBySample = assignedSample.methods.reduce((methodTotal, method) => {
        const removedTests =
          assignedSample.removedTestIdsByMethod[method.id] ?? []

        const activeTests = method.tests.filter(
          (test) => !removedTests.includes(test.id)
        )

        return methodTotal + activeTests.length
      }, 0)

      return sampleTotal + testsBySample
    }, 0)
  }, [assignedSamples])

  const handleSelectClient = (client: ClientItem) => {
    setSelectedClient(client)
  }

  const handleClearClient = () => {
    setSelectedClient(null)
  }

  const handleToggleSample = (sample: SampleItem) => {
    const exists = assignedSamples.some((item) => item.sample.id === sample.id)

    if (exists) {
      setAssignedSamples((prev) =>
        prev.filter((item) => item.sample.id !== sample.id)
      )

      if (selectedSampleId === sample.id) {
        setSelectedSampleId(null)
      }

      return
    }

    setAssignedSamples((prev) => [
      ...prev,
      {
        sample,
        methods: [],
        removedTestIdsByMethod: {},
      },
    ])

    setSelectedSampleId(sample.id)
  }

  const handleSelectSample = (sampleId: number) => {
    setSelectedSampleId(sampleId)
  }

  const handleToggleMethodForSample = (method: ReferenceMethodItem) => {
    if (!selectedSampleId) return

    setAssignedSamples((prev) =>
      prev.map((assignedSample) => {
        if (assignedSample.sample.id !== selectedSampleId) {
          return assignedSample
        }

        const exists = assignedSample.methods.some((item) => item.id === method.id)

        if (exists) {
          const updatedRemovedTests = {
            ...assignedSample.removedTestIdsByMethod,
          }

          delete updatedRemovedTests[method.id]

          return {
            ...assignedSample,
            methods: assignedSample.methods.filter((item) => item.id !== method.id),
            removedTestIdsByMethod: updatedRemovedTests,
          }
        }

        return {
          ...assignedSample,
          methods: [...assignedSample.methods, method],
          removedTestIdsByMethod: {
            ...assignedSample.removedTestIdsByMethod,
            [method.id]: [],
          },
        }
      })
    )
  }

  const handleRemoveTest = (
    sampleId: number,
    methodId: number,
    testId: number
  ) => {
    setAssignedSamples((prev) =>
      prev.map((assignedSample) => {
        if (assignedSample.sample.id !== sampleId) {
          return assignedSample
        }

        const removed = assignedSample.removedTestIdsByMethod[methodId] ?? []

        if (removed.includes(testId)) {
          return assignedSample
        }

        return {
          ...assignedSample,
          removedTestIdsByMethod: {
            ...assignedSample.removedTestIdsByMethod,
            [methodId]: [...removed, testId],
          },
        }
      })
    )
  }

  const handleRestoreTest = (
    sampleId: number,
    methodId: number,
    testId: number
  ) => {
    setAssignedSamples((prev) =>
      prev.map((assignedSample) => {
        if (assignedSample.sample.id !== sampleId) {
          return assignedSample
        }

        const removed = assignedSample.removedTestIdsByMethod[methodId] ?? []

        return {
          ...assignedSample,
          removedTestIdsByMethod: {
            ...assignedSample.removedTestIdsByMethod,
            [methodId]: removed.filter((id) => id !== testId),
          },
        }
      })
    )
  }

  const handleClearAll = () => {
    setPackageName("")
    setDescription("")
    setSelectedClient(null)
    setSelectedSampleId(null)
    setAssignedSamples([])
  }

  const handleSavePackage = () => {
    const payload = {
      name: packageName,
      description,
      client: selectedClient,
      samples: assignedSamples.map((assignedSample) => ({
        sample: assignedSample.sample,
        methods: assignedSample.methods.map((method) => {
          const removedTests =
            assignedSample.removedTestIdsByMethod[method.id] ?? []

          return {
            method,
            finalTests: method.tests.filter(
              (test) => !removedTests.includes(test.id)
            ),
            removedTests: method.tests.filter((test) =>
              removedTests.includes(test.id)
            ),
          }
        }),
      })),
    }

    console.log("Paquete a guardar:", payload)
  }

  return (
    <BaseLayout
      title="Paquetes por Cliente"
      description="Crea paquetes personalizados asignados a un cliente."
    >
      <div className="space-y-5 px-6 pb-10">
        <Card className="rounded-xl border shadow-sm">
          <CardHeader className="border-b bg-muted/20">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="h-5 w-5 text-primary" />
              Cliente del paquete
            </CardTitle>

            <CardDescription>
              Selecciona el cliente al que pertenecerá el paquete.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 p-5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                value={clientSearch}
                onChange={(event) => setClientSearch(event.target.value)}
                placeholder="Buscar cliente..."
                className="h-11 rounded-lg pl-9"
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {filteredClients.map((client) => {
                const isSelected = selectedClient?.id === client.id

                return (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() => handleSelectClient(client)}
                    className={`rounded-xl border p-4 text-left transition-all hover:border-primary/40 hover:shadow-sm ${isSelected
                      ? "border-primary bg-primary/5"
                      : "bg-background"
                      }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{client.name}</p>

                        <p className="text-xs text-muted-foreground">
                          {client.code}
                        </p>
                      </div>

                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                          }`}
                      >
                        {isSelected ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <User2 className="h-4 w-4" />
                        )}
                      </div>
                    </div>

                    <div className="mt-3">
                      <Badge variant="secondary" className="rounded-md">
                        {client.type}
                      </Badge>
                    </div>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-5 xl:grid-cols-[1fr_390px]">
          <div className="space-y-5">
            <Card className="rounded-xl border shadow-sm">
              <CardHeader className="border-b bg-muted/20">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <PackagePlus className="h-5 w-5 text-primary" />
                  Información del paquete
                </CardTitle>

                <CardDescription>
                  El paquete quedará asociado directamente al cliente
                  seleccionado.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5 p-5">
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Nombre del paquete</Label>

                    <Input
                      value={packageName}
                      onChange={(event) => setPackageName(event.target.value)}
                      placeholder="Ej. Paquete rutina sólidos"
                      className="h-10 rounded-lg"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Cliente seleccionado</Label>

                    <div className="flex h-10 items-center justify-between rounded-lg border bg-muted/20 px-3 text-sm">
                      {selectedClient ? (
                        <div className="flex min-w-0 items-center gap-2">
                          <Building2 className="h-4 w-4 shrink-0 text-primary" />

                          <span className="truncate font-medium">
                            {selectedClient.name} · {selectedClient.code}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">
                          Sin cliente seleccionado
                        </span>
                      )}

                      {selectedClient && (
                        <button
                          type="button"
                          onClick={handleClearClient}
                          className="ml-2 rounded-md text-muted-foreground hover:text-destructive"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Descripción</Label>

                  <Textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Describe el paquete..."
                    className="min-h-24 resize-none rounded-lg"
                  />
                </div>

                {selectedClient && (
                  <div className="rounded-xl border bg-primary/5 p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                        <Building2 className="h-5 w-5" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-muted-foreground">
                          Cliente asignado al paquete
                        </p>

                        <h3 className="truncate text-base font-semibold">
                          {selectedClient.name}
                        </h3>

                        <div className="mt-2 flex flex-wrap gap-2">
                          <Badge variant="secondary" className="rounded-md">
                            {selectedClient.code}
                          </Badge>

                          <Badge variant="outline" className="rounded-md">
                            {selectedClient.type}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-xl border shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Layers3 className="h-5 w-5 text-primary" />
                      Muestras
                    </CardTitle>

                    <CardDescription>
                      Agrega muestras al paquete del cliente.
                    </CardDescription>
                  </div>

                  <div className="relative w-80">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                    <Input
                      value={sampleSearch}
                      onChange={(event) => setSampleSearch(event.target.value)}
                      placeholder="Buscar muestra..."
                      className="h-10 rounded-lg pl-9"
                    />
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="grid gap-4 lg:grid-cols-3">
                  {filteredSamples.map((sample) => {
                    const isAssigned = assignedSamples.some(
                      (item) => item.sample.id === sample.id
                    )

                    const isActive = selectedSampleId === sample.id

                    return (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleToggleSample(sample)}
                        className={`rounded-xl border p-4 text-left transition-all hover:border-primary/40 hover:shadow-sm ${isAssigned
                          ? "border-primary bg-primary/5"
                          : "bg-background"
                          } ${isActive ? "ring-2 ring-primary/20" : ""}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-semibold">
                              {sample.name}
                            </p>

                            <p className="text-xs text-muted-foreground">
                              {sample.code}
                            </p>
                          </div>

                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${isAssigned
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground"
                              }`}
                          >
                            {isAssigned ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Plus className="h-4 w-4" />
                            )}
                          </div>
                        </div>

                        <div className="mt-3">
                          <Badge variant="secondary" className="rounded-md">
                            {sample.matrix}
                          </Badge>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {assignedSamples.length > 0 && (
              <Card className="rounded-xl border shadow-sm">
                <CardHeader>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <FlaskConical className="h-5 w-5 text-primary" />
                        Métodos por muestra
                      </CardTitle>

                      <CardDescription>
                        Selecciona una muestra y asígnale métodos de referencia.
                      </CardDescription>
                    </div>

                    <div className="relative w-80">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                      <Input
                        value={methodSearch}
                        onChange={(event) => setMethodSearch(event.target.value)}
                        placeholder="Buscar método..."
                        className="h-10 rounded-lg pl-9"
                      />
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {assignedSamples.map((item) => {
                      const isActive = selectedSampleId === item.sample.id

                      return (
                        <Button
                          key={item.sample.id}
                          type="button"
                          variant={isActive ? "default" : "outline"}
                          onClick={() => handleSelectSample(item.sample.id)}
                          className="rounded-lg"
                        >
                          {item.sample.code}
                        </Button>
                      )
                    })}
                  </div>

                  {!selectedSample ? (
                    <div className="rounded-xl border border-dashed p-8 text-center">
                      <ClipboardList className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />

                      <p className="text-sm font-medium">
                        Selecciona una muestra
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Elige una muestra para asignarle métodos.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-xl border bg-muted/20 p-4">
                        <p className="text-sm font-semibold">
                          {selectedSample.sample.name}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {selectedSample.sample.code} ·{" "}
                          {selectedSample.sample.matrix}
                        </p>
                      </div>

                      <div className="grid gap-4 lg:grid-cols-2">
                        {filteredMethods.map((method) => {
                          const isSelected = selectedSample.methods.some(
                            (item) => item.id === method.id
                          )

                          return (
                            <button
                              key={method.id}
                              type="button"
                              onClick={() => handleToggleMethodForSample(method)}
                              className={`rounded-xl border p-4 text-left transition-all hover:border-primary/40 hover:shadow-sm ${isSelected
                                ? "border-primary bg-primary/5"
                                : "bg-background"
                                }`}
                            >
                              <div className="flex items-start justify-between gap-4">
                                <div className="space-y-3">
                                  <div className="flex items-center gap-2">
                                    <div
                                      className={`flex h-9 w-9 items-center justify-center rounded-lg ${isSelected
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted text-muted-foreground"
                                        }`}
                                    >
                                      {isSelected ? (
                                        <Check className="h-4 w-4" />
                                      ) : (
                                        <Beaker className="h-4 w-4" />
                                      )}
                                    </div>

                                    <div>
                                      <h4 className="line-clamp-1 font-semibold">
                                        {method.name}
                                      </h4>

                                      <p className="text-xs text-muted-foreground">
                                        {method.code} · {method.reference}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap gap-2">
                                    <Badge
                                      variant="secondary"
                                      className="rounded-md"
                                    >
                                      {method.methodType}
                                    </Badge>

                                    <Badge
                                      variant="outline"
                                      className="rounded-md"
                                    >
                                      {method.tests.length} pruebas
                                    </Badge>

                                    <Badge
                                      variant="outline"
                                      className="rounded-md"
                                    >
                                      {method.validity}
                                    </Badge>
                                  </div>
                                </div>

                                <div
                                  className={`rounded-md border px-3 py-1 text-xs font-medium ${isSelected
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "text-muted-foreground"
                                    }`}
                                >
                                  {isSelected ? "Asignado" : "Asignar"}
                                </div>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {assignedSamples.length > 0 && (
              <Card className="rounded-xl border shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardList className="h-5 w-5 text-primary" />
                    Configuración final por muestra
                  </CardTitle>

                  <CardDescription>
                    Quita pruebas del registro sin modificar el método original.
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-5">
                  {assignedSamples.map((assignedSample) => (
                    <div
                      key={assignedSample.sample.id}
                      className="rounded-xl border bg-background"
                    >
                      <div className="flex items-start justify-between gap-4 border-b bg-muted/20 p-4">
                        <div>
                          <p className="font-semibold">
                            {assignedSample.sample.name}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {assignedSample.sample.code} ·{" "}
                            {assignedSample.sample.matrix}
                          </p>
                        </div>

                        <Badge variant="secondary" className="rounded-md">
                          {assignedSample.methods.length} métodos
                        </Badge>
                      </div>

                      <div className="space-y-4 p-4">
                        {assignedSample.methods.length === 0 ? (
                          <div className="rounded-lg border border-dashed p-6 text-center">
                            <FlaskConical className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />

                            <p className="text-sm font-medium">
                              Sin métodos asignados
                            </p>

                            <p className="text-xs text-muted-foreground">
                              Selecciona esta muestra y agrega métodos.
                            </p>
                          </div>
                        ) : (
                          assignedSample.methods.map((method) => {
                            const removedTests =
                              assignedSample.removedTestIdsByMethod[method.id] ??
                              []

                            const finalTests = method.tests.filter(
                              (test) => !removedTests.includes(test.id)
                            )

                            return (
                              <div
                                key={method.id}
                                className="rounded-lg border p-4"
                              >
                                <div className="mb-4 flex items-start justify-between gap-4">
                                  <div>
                                    <p className="font-semibold">
                                      {method.name}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                      {method.code} · {method.reference}
                                    </p>
                                  </div>

                                  <Badge className="rounded-md">
                                    {finalTests.length} pruebas finales
                                  </Badge>
                                </div>

                                <div className="grid gap-3 lg:grid-cols-2">
                                  {method.tests.map((test) => {
                                    const isRemoved = removedTests.includes(
                                      test.id
                                    )

                                    return (
                                      <div
                                        key={test.id}
                                        className={`rounded-lg border p-4 transition-all ${isRemoved
                                          ? "border-dashed bg-muted/30 opacity-60"
                                          : "bg-background"
                                          }`}
                                      >
                                        <div className="flex items-start justify-between gap-3">
                                          <div className="min-w-0 space-y-2">
                                            <div>
                                              <p className="truncate text-sm font-semibold">
                                                {test.name}
                                              </p>

                                              <p className="text-xs text-muted-foreground">
                                                {test.area}
                                              </p>
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                              <Badge
                                                variant="secondary"
                                                className="rounded-md"
                                              >
                                                {test.type}
                                              </Badge>

                                              <Badge
                                                variant="outline"
                                                className="rounded-md"
                                              >
                                                {test.range}
                                              </Badge>
                                            </div>
                                          </div>

                                          {isRemoved ? (
                                            <Button
                                              variant="outline"
                                              size="sm"
                                              onClick={() =>
                                                handleRestoreTest(
                                                  assignedSample.sample.id,
                                                  method.id,
                                                  test.id
                                                )
                                              }
                                              className="rounded-md"
                                            >
                                              Restaurar
                                            </Button>
                                          ) : (
                                            <Button
                                              variant="ghost"
                                              size="icon"
                                              onClick={() =>
                                                handleRemoveTest(
                                                  assignedSample.sample.id,
                                                  method.id,
                                                  test.id
                                                )
                                              }
                                              className="h-8 w-8 rounded-md text-muted-foreground hover:text-destructive"
                                            >
                                              <Trash2 className="h-4 w-4" />
                                            </Button>
                                          )}
                                        </div>
                                      </div>
                                    )
                                  })}
                                </div>
                              </div>
                            )
                          })
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-5">
            <Card className="sticky top-6 rounded-xl border shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-primary" />
                  Resumen
                </CardTitle>

                <CardDescription>
                  Vista previa del paquete asignado al cliente.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="rounded-lg border bg-muted/20 p-4">
                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    Cliente
                  </p>

                  {selectedClient ? (
                    <div className="mt-2 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">
                          {selectedClient.name}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {selectedClient.code} · {selectedClient.type}
                        </p>
                      </div>

                      <Building2 className="h-5 w-5 shrink-0 text-primary" />
                    </div>
                  ) : (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Sin cliente asignado
                    </p>
                  )}

                  <Separator className="my-4" />

                  <p className="text-xs font-medium uppercase text-muted-foreground">
                    Paquete
                  </p>

                  <p className="mt-1 font-semibold">
                    {packageName || "Sin nombre"}
                  </p>

                  <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">
                    {description || "Sin descripción"}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-lg border p-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Layers3 className="h-4 w-4" />
                      <span className="text-xs">Muestras</span>
                    </div>

                    <p className="mt-2 text-2xl font-bold">
                      {assignedSamples.length}
                    </p>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Beaker className="h-4 w-4" />
                      <span className="text-xs">Métodos</span>
                    </div>

                    <p className="mt-2 text-2xl font-bold">{totalMethods}</p>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <FlaskConical className="h-4 w-4" />
                      <span className="text-xs">Pruebas</span>
                    </div>

                    <p className="mt-2 text-2xl font-bold">
                      {totalFinalTests}
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold">
                      Muestras asignadas
                    </h4>

                    {assignedSamples.length > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClearAll}
                        className="h-8 rounded-md text-xs"
                      >
                        Limpiar
                      </Button>
                    )}
                  </div>

                  {assignedSamples.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-center">
                      <Plus className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />

                      <p className="text-sm font-medium">
                        No hay muestras asignadas
                      </p>

                      <p className="text-xs text-muted-foreground">
                        Selecciona muestras del catálogo.
                      </p>
                    </div>
                  ) : (
                    <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
                      {assignedSamples.map((item) => (
                        <div
                          key={item.sample.id}
                          className={`rounded-lg border bg-background p-3 ${selectedSampleId === item.sample.id
                            ? "border-primary"
                            : ""
                            }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleSelectSample(item.sample.id)}
                              className="min-w-0 text-left"
                            >
                              <p className="truncate text-sm font-medium">
                                {item.sample.name}
                              </p>

                              <p className="truncate text-xs text-muted-foreground">
                                {item.sample.code} · {item.methods.length}{" "}
                                métodos
                              </p>
                            </button>

                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggleSample(item.sample)}
                              className="h-8 w-8 shrink-0 rounded-md text-muted-foreground hover:text-destructive"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Separator />

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">
                    Resultado final del paquete
                  </h4>

                  {assignedSamples.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-6 text-center">
                      <ClipboardList className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />

                      <p className="text-sm font-medium">Sin configuración</p>

                      <p className="text-xs text-muted-foreground">
                        Agrega muestras, métodos y pruebas.
                      </p>
                    </div>
                  ) : (
                    <div className="max-h-[320px] space-y-3 overflow-y-auto pr-1">
                      {assignedSamples.map((assignedSample) => (
                        <div
                          key={assignedSample.sample.id}
                          className="rounded-lg border bg-background p-3"
                        >
                          <p className="truncate text-sm font-semibold">
                            {assignedSample.sample.code} ·{" "}
                            {assignedSample.sample.name}
                          </p>

                          <div className="mt-2 space-y-2">
                            {assignedSample.methods.length === 0 ? (
                              <p className="text-xs text-muted-foreground">
                                Sin métodos asignados
                              </p>
                            ) : (
                              assignedSample.methods.map((method) => {
                                const removedTests =
                                  assignedSample.removedTestIdsByMethod[
                                  method.id
                                  ] ?? []

                                const finalTests = method.tests.filter(
                                  (test) => !removedTests.includes(test.id)
                                )

                                return (
                                  <div
                                    key={method.id}
                                    className="rounded-md bg-muted/30 p-2"
                                  >
                                    <p className="truncate text-xs font-medium">
                                      {method.code} · {method.name}
                                    </p>

                                    <p className="text-xs text-muted-foreground">
                                      {finalTests.length} de{" "}
                                      {method.tests.length} pruebas activas
                                    </p>
                                  </div>
                                )
                              })
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button
                  onClick={handleSavePackage}
                  disabled={!selectedClient || !packageName || assignedSamples.length === 0}
                  className="h-10 w-full rounded-lg"
                >
                  Guardar paquete
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </BaseLayout>
  )
}