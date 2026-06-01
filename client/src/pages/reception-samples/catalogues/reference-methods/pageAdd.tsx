"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useSelector } from "react-redux"
import { useForm, useFieldArray, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import { BaseLayout } from "@/components/layouts/base-layout"
import {
  Card,
  CardContent,
  CardHeader,
  CardDescription,
  CardTitle,
} from "@/components/ui/card"
import { FormInput } from "@/components/ui/input"
import { Form } from "@/components/ui/form"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

import { Plus, Trash2 } from "lucide-react"

import { FormActionButtons } from "@/components/form-action-buttons"
import { SecurityAuthModal } from "@/components/modals/security-auth-modal"
import type { AuthFormValues } from "@/components/modals/security-auth-modal"
import { selectCurrentUser } from "@/app/states/auth"

import {
  usePostReferenceMethodMutation,
  usePutReferenceMethodMutation,
  useGetReferenceMethodByIdQuery,
  usePostDeterminationsMutation,
} from "@/services/sample-reception.services"

import { useGetClientSelectQuery } from "@/services/client.services"

const OPERATOR_OPTIONS = [
  { value: "RANGO", label: "Rango (Entre)" },
  { value: "<=", label: "Menor o igual que (<=)" },
  { value: ">=", label: "Mayor o igual que (>=)" },
  { value: "<", label: "Menor que (<)" },
  { value: ">", label: "Mayor que (>)" },
  { value: "=", label: "Igual a (=)" },
]

const UNIT_OPTIONS = [
  { value: "%", label: "% (Porcentaje)" },
  { value: "mg", label: "mg" },
  { value: "g", label: "g" },
  { value: "mL", label: "mL" },
  { value: "L", label: "L" },
  { value: "mg/L", label: "mg/L" },
  { value: "ppm", label: "ppm" },
  { value: "°C", label: "°C" },
  { value: "UI", label: "UI" },
  { value: "UFC/g", label: "UFC/g" },
  { value: "UFC/mL", label: "UFC/mL" },
]

const STATUS_REASON_OPTIONS = [
  { value: "CREACIÓN DE MÉTODO", label: "CREACIÓN DE MÉTODO" },
  { value: "ACTUALIZACIÓN DE MÉTODO", label: "ACTUALIZACIÓN DE MÉTODO" },
  { value: "CORRECCIÓN DE DATOS", label: "CORRECCIÓN DE DATOS" },
  { value: "INACTIVACIÓN DE MÉTODO", label: "INACTIVACIÓN DE MÉTODO" },
]

const METHOD_TYPE_OPTIONS = [
  { value: "CLIENTE", label: "Cliente" },
  { value: "FARMACOPEA", label: "Farmacopea" },
]

const DETERMINATION_TYPE_OPTIONS = [
  { value: "CUANTITATIVA", label: "Cuantitativa" },
  { value: "CUALITATIVA", label: "Cualitativa" },
]

const getDefaultDetermination = () => ({
  name: "",
  type: "CUANTITATIVA",
  operator: "RANGO",
  range_min: "",
  range_max: "",
  range_unit: "",
  description: "",
})

const determinationSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().min(1, "El nombre de la determinación es obligatorio"),
    type: z.string().min(1, "El tipo es obligatorio"),
    operator: z.string().optional(),
    range_min: z.string().optional(),
    range_max: z.string().optional(),
    range_unit: z.string().optional(),
    description: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "CUANTITATIVA") {
      if (!data.operator?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["operator"],
          message: "Requerido",
        })
      }

      if (data.operator === "RANGO") {
        if (!data.range_min?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["range_min"],
            message: "Requerido",
          })
        }

        if (!data.range_max?.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["range_max"],
            message: "Requerido",
          })
        }
      } else if (!data.range_min?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["range_min"],
          message: "Requerido",
        })
      }

      if (!data.range_unit?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["range_unit"],
          message: "Requerido",
        })
      }
    }

    if (data.type === "CUALITATIVA" && !data.description?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["description"],
        message: "La descripción es obligatoria",
      })
    }
  })

const formSchema = z
  .object({
    name: z.string().min(1, "El nombre es obligatorio"),
    reference: z.string().min(1, "La referencia es obligatoria"),
    code: z.string().min(1, "El código es obligatorio"),
    validity: z.string().min(1, "La vigencia es obligatoria"),
    method_type: z.string().min(1, "El tipo de método es obligatorio"),
    client: z.string().optional(),
    notes: z.string().optional(),
    determinations: z
      .array(determinationSchema)
      .min(1, "Debe agregar al menos una determinación"),
  })
  .superRefine((data, ctx) => {
    if (data.method_type === "CLIENTE" && !data.client?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["client"],
        message: "El cliente es obligatorio",
      })
    }
  })

type ReferenceMethodFormValues = z.infer<typeof formSchema>

const parseRangueString = (rangueStr?: string | null) => {
  const value = String(rangueStr || "").trim()

  if (!value || value === "N/A") {
    return {
      operator: "RANGO",
      range_min: "",
      range_max: "",
      range_unit: "",
    }
  }

  const operatorMatch = value.match(/^(<=|>=|<|>|=)\s*([\d.,]+)\s*(.*)$/)

  if (operatorMatch) {
    return {
      operator: operatorMatch[1],
      range_min: operatorMatch[2],
      range_max: "",
      range_unit: operatorMatch[3]?.trim() || "",
    }
  }

  const rangeMatch = value.match(/^([\d.,]+)\s*-\s*([\d.,]+)\s*(.*)$/)

  if (rangeMatch) {
    return {
      operator: "RANGO",
      range_min: rangeMatch[1],
      range_max: rangeMatch[2],
      range_unit: rangeMatch[3]?.trim() || "",
    }
  }

  return {
    operator: "RANGO",
    range_min: value,
    range_max: "",
    range_unit: "",
  }
}

const buildRangueString = (
  det: ReferenceMethodFormValues["determinations"][number]
) => {
  if (det.type !== "CUANTITATIVA") return "N/A"

  if (det.operator === "RANGO") {
    return `${det.range_min} - ${det.range_max} ${det.range_unit}`.trim()
  }

  return `${det.operator} ${det.range_min} ${det.range_unit}`.trim()
}

const getClientValue = (client: any, clientOptionsData: any[] = []) => {
  if (!client) return ""

  const rawValue =
    typeof client === "string" || typeof client === "number"
      ? String(client)
      : String(client.folio || client.value || client.id || "")

  if (!clientOptionsData?.length) return rawValue

  const optionFound = clientOptionsData.find((option: any) => {
    return (
      String(option.value) === rawValue ||
      String(option.folio) === rawValue ||
      String(option.id) === rawValue
    )
  })

  return optionFound ? String(optionFound.value) : rawValue
}

const normalizeMethodData = (
  methodDataResponse: any,
  clientOptionsData: any[] = []
): ReferenceMethodFormValues => {
  const methodType = methodDataResponse?.method_type || "FARMACOPEA"

  return {
    name: methodDataResponse?.name || "",
    reference: methodDataResponse?.reference || "",
    code: methodDataResponse?.code || "",
    validity: methodDataResponse?.validity || "",
    method_type: methodType,
    client:
      methodType === "CLIENTE"
        ? getClientValue(methodDataResponse?.client, clientOptionsData)
        : "",
    notes: methodDataResponse?.notes || "",
    determinations:
      methodDataResponse?.determinations?.length > 0
        ? methodDataResponse.determinations.map((det: any) => {
            const parsed = parseRangueString(det.rangue)

            return {
              id: det.id ? String(det.id) : undefined,
              name: det.name || "",
              type: det.type || "CUANTITATIVA",
              operator: parsed.operator,
              range_min: det.type === "CUANTITATIVA" ? parsed.range_min : "",
              range_max: det.type === "CUANTITATIVA" ? parsed.range_max : "",
              range_unit: det.type === "CUANTITATIVA" ? parsed.range_unit : "",
              description:
                det.description && det.description !== "N/A"
                  ? det.description
                  : "",
            }
          })
        : [getDefaultDetermination()],
  }
}

export default function ReferenceMethodAddPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = Boolean(id)

  const currentUser = useSelector(selectCurrentUser)
  const currentUserName = currentUser?.username || "SISTEMA"

  const [submitType, setSubmitType] = useState<
    "save" | "create_another" | "continue_editing"
  >("save")

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [pendingFormData, setPendingFormData] =
    useState<ReferenceMethodFormValues | null>(null)

  const form = useForm<ReferenceMethodFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      reference: "",
      code: "",
      validity: "",
      method_type: "FARMACOPEA",
      client: "",
      notes: "",
      determinations: [getDefaultDetermination()],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "determinations",
  })

  const watchedDeterminations = useWatch({
    control: form.control,
    name: "determinations",
  })

  const watchedMethodType = useWatch({
    control: form.control,
    name: "method_type",
  })

  const isClientMethod = watchedMethodType === "CLIENTE"

  const {
    data: methodDataResponse,
    isLoading: isFetching,
    refetch: refetchMethod,
  } = useGetReferenceMethodByIdQuery(id, {
    skip: !isEditMode,
  })

  const { data: clientOptionsData = [], isLoading: isLoadingClients } =
    useGetClientSelectQuery(undefined, {
      refetchOnMountOrArgChange: true,
    })

  const [postReferenceMethod, { isLoading: isCreating }] =
    usePostReferenceMethodMutation()

  const [putReferenceMethod, { isLoading: isUpdating }] =
    usePutReferenceMethodMutation()

  const [postDeterminations, { isLoading: isSavingDeterminations }] =
    usePostDeterminationsMutation()

  const isSaving = isCreating || isUpdating || isSavingDeterminations

  useEffect(() => {
    if (!isEditMode || !methodDataResponse) return

    if (methodDataResponse.method_type === "CLIENTE" && isLoadingClients) {
      return
    }

    form.reset(normalizeMethodData(methodDataResponse, clientOptionsData))
  }, [
    isEditMode,
    methodDataResponse,
    clientOptionsData,
    isLoadingClients,
    form,
  ])

  useEffect(() => {
    if (watchedMethodType === "FARMACOPEA") {
      form.setValue("client", "", {
        shouldDirty: true,
        shouldValidate: true,
      })
    }
  }, [watchedMethodType, form])

  useEffect(() => {
    watchedDeterminations?.forEach((det, index) => {
      if (det?.type === "CUANTITATIVA" && det?.description) {
        form.setValue(`determinations.${index}.description`, "", {
          shouldDirty: true,
          shouldValidate: false,
        })
      }

      if (
        det?.type === "CUALITATIVA" &&
        (det?.range_min || det?.range_max || det?.range_unit)
      ) {
        form.setValue(`determinations.${index}.operator`, "RANGO", {
          shouldDirty: true,
          shouldValidate: false,
        })
        form.setValue(`determinations.${index}.range_min`, "", {
          shouldDirty: true,
          shouldValidate: false,
        })
        form.setValue(`determinations.${index}.range_max`, "", {
          shouldDirty: true,
          shouldValidate: false,
        })
        form.setValue(`determinations.${index}.range_unit`, "", {
          shouldDirty: true,
          shouldValidate: false,
        })
      }
    })
  }, [watchedDeterminations, form])

  function handlePreSubmit(data: ReferenceMethodFormValues) {
    setPendingFormData(data)
    setIsAuthModalOpen(true)
  }

  async function handleConfirmAction(authData: AuthFormValues) {
    if (!pendingFormData) return

    setIsAuthModalOpen(false)

    try {
      const determinationsPayload = pendingFormData.determinations.map((det) => ({
        name: det.name,
        type: det.type,
        rangue: buildRangueString(det),
        description: det.description?.trim() ? det.description : "N/A",
      }))

      const detResponse = await postDeterminations(determinationsPayload).unwrap()

      const finalDeterminationIds = detResponse?.saved_ids || []

      const referenceMethodPayload = {
        name: pendingFormData.name,
        reference: pendingFormData.reference,
        code: pendingFormData.code,
        validity: pendingFormData.validity,
        method_type: pendingFormData.method_type,
        client:
          pendingFormData.method_type === "CLIENTE"
            ? pendingFormData.client
            : null,
        notes: pendingFormData.notes || "",
        determinations: finalDeterminationIds,
        audit_change_reason: authData.reason,
        audit_notes: authData.notes,
        audit_user: currentUserName,
      }

      if (isEditMode) {
        await putReferenceMethod({
          id,
          data: referenceMethodPayload,
        }).unwrap()

        await refetchMethod()
      } else {
        await postReferenceMethod(referenceMethodPayload).unwrap()
      }

      await showSuccessAlert(
        "¡Proceso completado!",
        isEditMode
          ? "Los datos del método se han actualizado correctamente."
          : "El nuevo método de referencia ha sido registrado en el catálogo."
      )

      if (submitType === "save") {
        navigate("/catalogs/reference-methods-cat/")
      }

      if (submitType === "create_another") {
        form.reset({
          name: "",
          reference: "",
          code: "",
          validity: "",
          method_type: "FARMACOPEA",
          client: "",
          notes: "",
          determinations: [getDefaultDetermination()],
        })
      }
    } catch (error: any) {
      const errorMessage =
        error?.data?.message ||
        error?.data?.error ||
        "Ocurrió un problema al intentar guardar la información."

      showErrorAlert("No se pudo guardar", errorMessage)
    }
  }

  if (isEditMode && (isFetching || isLoadingClients)) {
    return (
      <BaseLayout
        title="Cargando..."
        description="Preparando la información del método para su edición."
      >
        <div className="flex h-64 items-center justify-center font-medium text-muted-foreground">
          Cargando los detalles del método...
        </div>
      </BaseLayout>
    )
  }

  return (
    <BaseLayout
      title={
        isEditMode
          ? "Modificar Método de Referencia"
          : "Nuevo Método de Referencia"
      }
      description={
        isEditMode
          ? "Actualiza los detalles del método de referencia seleccionado en el sistema."
          : "Registra un nuevo método de referencia para utilizarlo en tu catálogo."
      }
    >
      <div className="px-4 lg:px-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handlePreSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>
                  {isEditMode
                    ? "Detalles del Método de Referencia"
                    : "Información del Método de Referencia"}
                </CardTitle>
                <CardDescription>
                  Completa los campos requeridos para configurar este registro y
                  sus determinaciones.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                <Separator className="mb-8" />

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  <FormInput
                    control={form.control}
                    name="method_type"
                    label="Tipo de Método"
                    type="select"
                    options={METHOD_TYPE_OPTIONS}
                    required
                  />

                  {isClientMethod && (
                    <FormInput
                      control={form.control}
                      name="client"
                      label="ID Cliente"
                      isIdLookup
                      required
                      placeholder="ID + ENTER"
                      options={clientOptionsData || []}
                    />
                  )}

                  <FormInput
                    control={form.control}
                    name="name"
                    label="Nombre del Método"
                    required
                    placeholder="Ej. Determinación de humedad..."
                    isTextarea
                  />

                  <FormInput
                    control={form.control}
                    name="code"
                    label="Código"
                    required
                    placeholder="Ej. M-01..."
                  />

                  <FormInput
                    control={form.control}
                    name="reference"
                    label="Referencia"
                    required
                    placeholder="Ej. NOM-001-SSA1..."
                  />

                  <FormInput
                    control={form.control}
                    name="validity"
                    label="Vigencia"
                    required
                    placeholder="Ej. Indeterminada..."
                    type="date"
                  />
                </div>

                <Separator className="my-8" />

                <div className="space-y-4">
                  <div className="flex flex-col gap-4 2xl:flex-row 2xl:items-center 2xl:justify-between">
                    <div>
                      <h3 className="mb-1 text-base font-medium">
                        Determinaciones / Pruebas
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Define los parámetros y rangos numéricos con su unidad
                        de medida.
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      className="flex w-full items-center justify-center gap-2 border-2 border-dashed border-muted-foreground/30 px-4 py-2 text-xs font-medium text-muted-foreground transition-all hover:border-primary/50 hover:bg-primary/5 hover:text-primary sm:w-fit"
                      onClick={() => append(getDefaultDetermination())}
                    >
                      <Plus className="h-4 w-4" />
                      Agregar otra prueba
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {fields.map((field, index) => {
                      const isQualitative =
                        watchedDeterminations?.[index]?.type === "CUALITATIVA"

                      const currentOperator =
                        watchedDeterminations?.[index]?.operator

                      return (
                        <div
                          key={field.id}
                          className="grid grid-cols-1 gap-4 rounded-lg border bg-muted/10 p-4 2xl:grid-cols-12 2xl:items-start 2xl:border-0 2xl:bg-transparent 2xl:p-0"
                        >
                          <div className="2xl:col-span-3">
                            <FormInput
                              control={form.control}
                              name={`determinations.${index}.name`}
                              label="Nombre"
                              placeholder="Ej. Recuento de aerobios..."
                              required
                            />
                          </div>

                          <div className="2xl:col-span-2">
                            <FormInput
                              control={form.control}
                              name={`determinations.${index}.type`}
                              label="Tipo"
                              type="select"
                              options={DETERMINATION_TYPE_OPTIONS}
                              required
                            />
                          </div>

                          {!isQualitative && (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:col-span-6 2xl:grid-cols-6">
                              <div className="sm:col-span-2 2xl:col-span-2">
                                <FormInput
                                  control={form.control}
                                  name={`determinations.${index}.operator`}
                                  label="Operador"
                                  type="select"
                                  options={OPERATOR_OPTIONS}
                                  required
                                />
                              </div>

                              {currentOperator === "RANGO" ? (
                                <>
                                  <div className="2xl:col-span-1">
                                    <FormInput
                                      control={form.control}
                                      name={`determinations.${index}.range_min`}
                                      label="Min"
                                      placeholder="0"
                                      numbersOnly
                                      required
                                    />
                                  </div>

                                  <div className="2xl:col-span-1">
                                    <FormInput
                                      control={form.control}
                                      name={`determinations.${index}.range_max`}
                                      label="Max"
                                      placeholder="10"
                                      numbersOnly
                                      required
                                    />
                                  </div>
                                </>
                              ) : (
                                <div className="2xl:col-span-2">
                                  <FormInput
                                    control={form.control}
                                    name={`determinations.${index}.range_min`}
                                    label="Valor"
                                    placeholder="1000"
                                    numbersOnly
                                    required
                                  />
                                </div>
                              )}

                              <div className="sm:col-span-2 2xl:col-span-2">
                                <FormInput
                                  control={form.control}
                                  name={`determinations.${index}.range_unit`}
                                  label="Unidad"
                                  type="select"
                                  options={UNIT_OPTIONS}
                                  required
                                />
                              </div>
                            </div>
                          )}

                          {isQualitative && (
                            <div className="2xl:col-span-6">
                              <FormInput
                                control={form.control}
                                name={`determinations.${index}.description`}
                                label="Descripción"
                                placeholder="Ej. Ausente..."
                                required
                                isTextarea
                              />
                            </div>
                          )}

                          <div className="flex justify-end 2xl:col-span-1 2xl:pt-7">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 text-destructive hover:bg-destructive/10"
                              disabled={fields.length === 1}
                              onClick={() => remove(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <Separator className="my-8" />

                <div className="space-y-6">
                  <FormInput
                    control={form.control}
                    name="notes"
                    label="Notas / Observaciones Generales"
                    placeholder="Añade una breve explicación o detalles adicionales sobre el método..."
                    isTextarea
                  />

                  <FormActionButtons
                    isEditMode={isEditMode}
                    isSaving={isSaving}
                    submitType={submitType}
                    setSubmitType={setSubmitType}
                    onCancel={() => navigate("/catalogs/reference-methods-cat/")}
                  />
                </div>
              </CardContent>
            </Card>
          </form>
        </Form>

        <SecurityAuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onSuccess={handleConfirmAction}
          isParentLoading={isSaving}
          actionText={
            isEditMode
              ? "actualizar la información del método"
              : "agregar un nuevo método"
          }
          reasonOptions={STATUS_REASON_OPTIONS}
        />
      </div>
    </BaseLayout>
  )
}