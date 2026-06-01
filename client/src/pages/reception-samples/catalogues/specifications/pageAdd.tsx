"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { BaseLayout } from "@/components/layouts/base-layout"
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card"
import { FormInput } from "@/components/ui/input"
import { Form } from "@/components/ui/form"
import { useState, useEffect } from "react"
import { Separator } from "@/components/ui/separator"
import { useNavigate, useParams } from "react-router-dom"
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

// -*- IMPORTAMOS EL NUEVO COMPONENTE -*-
import { FormActionButtons } from "@/components/form-action-buttons"

// -*- IMPORTAMOS EL MODAL Y SU TIPO -*-
import { SecurityAuthModal } from "@/components/modals/security-auth-modal"
import type { AuthFormValues } from "@/components/modals/security-auth-modal"
import { selectCurrentUser } from "@/app/states/auth"
import { useSelector } from "react-redux"

// -*- ENDPOINTS Y SERVICIOS -*-
import {
    usePostSpecificationMutation,
    usePutSpecificationMutation,
    useGetSpecificationsByIdQuery
} from '@/services/sample-reception.services'

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    name: z.string().min(1, "EL NOMBRE DE LA ESPECIFICACIÓN ES OBLIGATORIO"),
    type: z.string().min(1, "EL TIPO DE ESPECIFICACIÓN ES OBLIGATORIO"),
})

type SpecificationFormValues = z.infer<typeof formSchema>

// -*- OPCIONES DE MOTIVOS ESPECÍFICAS PARA ESPESIFICACIINES -*-
const STATUS_REASON_OPTIONS = [
    { value: "CREACIÓN DE ESPECIFICACIÓN", label: "CREACIÓN DE ESPECIFICACIÓN" },
    { value: "ACTUALIZACIÓN DE ESPECIFICACIÓN", label: "ACTUALIZACIÓN DE ESPECIFICACIÓN" },
    { value: "CORRECCIÓN DE DATOS", label: "CORRECCIÓN DE DATOS" },
    { value: "INACTIVACIÓN DE ESPECIFICACIÓN", label: "INACTIVACIÓN DE ESPECIFICACIÓN" }
];

export default function SpecificationsAddPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "SISTEMA";

    // -*- ESTADOS LOCALES -*-
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')

    // -*- ESTADOS DEL MODAL -*-
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<SpecificationFormValues | null>(null);

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<SpecificationFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            type: "",
        },
    })

    // -*- HOOKS DE API -*-
    const { data: specificationDataResponse, isLoading: isFetching } = useGetSpecificationsByIdQuery(id, { skip: !isEditMode })
    const [postSpecification, { isLoading: isCreating }] = usePostSpecificationMutation()
    const [putSpecification, { isLoading: isUpdating }] = usePutSpecificationMutation()

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {
        if (isEditMode && specificationDataResponse) {
            form.reset({
                name: specificationDataResponse.name || "",
                type: specificationDataResponse.type || "",
            });
        }
    }, [isEditMode, specificationDataResponse, form])

    // -*- PASO 1: INTERCEPTAMOS EL ENVÍO DEL FORMULARIO -*-
    function handlePreSubmit(data: SpecificationFormValues) {
        setPendingFormData(data);
        setIsAuthModalOpen(true);
    }

    // -*- PASO 2: EJECUTAMOS EL GUARDADO DESPUÉS DE LA FIRMA -*-
    async function handleConfirmAction(authData: AuthFormValues) {
        if (!pendingFormData) return;
        setIsAuthModalOpen(false);

        try {
            const payloadToSubmit = {
                ...pendingFormData,
                audit_change_reason: authData.reason,
                audit_notes: authData.notes,
                audit_user: currentUserName,
            };

            // 2. Ejecutamos la petición a la API
            if (isEditMode) {
                await putSpecification({ id, data: payloadToSubmit }).unwrap()
            } else {
                await postSpecification(payloadToSubmit).unwrap()
            }

            // 3. Mostramos la alerta de éxito
            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'Los datos de la especificación se han actualizado correctamente.'
                    : 'La nueva especificación ha sido registrada en el catálogo.'
            )

            // 4. Redirigimos o limpiamos el formulario
            if (submitType === 'save') {
                navigate("/catalogs/specification-cat/")
            } else if (submitType === 'create_another') {
                form.reset({
                    name: "",
                    type: "",
                })
            }

        } catch (error: any) {
            const errorMessage = error?.data?.message || 'Ocurrió un problema al intentar guardar la información.'
            showErrorAlert('No se pudo guardar', errorMessage)
        }
    }

    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Preparando la información de la especificación para su edición.">
                <div className="flex justify-center items-center h-64 text-muted-foreground font-medium">
                    Cargando los detalles de la especificación...
                </div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout
            title={isEditMode ? "Modificar Especificación" : "Nueva Especificación"}
            description={isEditMode ? "Actualiza los detalles de la especificación seleccionada en el sistema." : "Registra una nueva especificación para utilizarla en tu catálogo."}
        >
            <div className="px-4 lg:px-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handlePreSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Detalles de la Especificación" : "Información de la Especificación"}</CardTitle>
                                <CardDescription>Completa los campos requeridos para configurar este registro.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator className="mb-8" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput
                                        control={form.control}
                                        name="name"
                                        label="Nombre de la Especificación"
                                        placeholder="Ej. Activo, En Progreso, Cancelado..."
                                        className="uppercase"
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="type"
                                        label="Tipo de Especificación"
                                        placeholder="Ej. Producto, Servicio, etc."
                                        className="uppercase"
                                    />
                                </div>
                                <FormActionButtons
                                    isEditMode={isEditMode}
                                    isSaving={isSaving}
                                    submitType={submitType}
                                    setSubmitType={setSubmitType}
                                    onCancel={() => navigate("/catalogs/specification-cat/")}
                                />

                            </CardContent>
                        </Card>
                    </form>
                </Form>

                <SecurityAuthModal
                    isOpen={isAuthModalOpen}
                    onClose={() => setIsAuthModalOpen(false)}
                    onSuccess={handleConfirmAction}
                    isParentLoading={isSaving}
                    actionText={isEditMode ? "actualizar la información de la especificación" : "agregar una nueva especificación"}
                    reasonOptions={STATUS_REASON_OPTIONS}
                />
            </div>
        </BaseLayout>
    )
}