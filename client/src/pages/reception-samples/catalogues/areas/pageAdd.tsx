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
    usePostAreaMutation,
    usePutAreaMutation,
    useGetAreasByIdQuery
} from '@/services/sample-reception.services'

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    name: z.string().min(1, "EL NOMBRE DEL ÁREA ES OBLIGATORIO"),
    description: z.string().optional(),
})

type AreaFormValues = z.infer<typeof formSchema>

// -*- OPCIONES DE MOTIVOS ESPECÍFICAS PARA ESTATUS -*-
const STATUS_REASON_OPTIONS = [
    { value: "CREACIÓN DE ÁREA", label: "CREACIÓN DE ÁREA" },
    { value: "ACTUALIZACIÓN DE ÁREA", label: "ACTUALIZACIÓN DE ÁREA" },
    { value: "CORRECCIÓN DE DATOS", label: "CORRECCIÓN DE DATOS" },
    { value: "INACTIVACIÓN DE ÁREA", label: "INACTIVACIÓN DE ÁREA" }
];

export default function AreasAddPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "SISTEMA";

    // -*- ESTADOS LOCALES -*-
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')

    // -*- ESTADOS DEL MODAL -*-
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<AreaFormValues | null>(null);

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<AreaFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            description: "",
        },
    })

    // -*- HOOKS DE API -*-
    const { data: areaDataResponse, isLoading: isFetching } = useGetAreasByIdQuery(id, { skip: !isEditMode })
    const [postArea, { isLoading: isCreating }] = usePostAreaMutation()
    const [putArea, { isLoading: isUpdating }] = usePutAreaMutation()

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {
        if (isEditMode && areaDataResponse) {
            form.reset({
                name: areaDataResponse.name || "",
                description: areaDataResponse.description || "",
            });
        }
    }, [isEditMode, areaDataResponse, form])

    // -*- PASO 1: INTERCEPTAMOS EL ENVÍO DEL FORMULARIO -*-
    function handlePreSubmit(data: AreaFormValues) {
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
                await putArea({ id, data: payloadToSubmit }).unwrap()
            } else {
                await postArea(payloadToSubmit).unwrap()
            }

            // 3. Mostramos la alerta de éxito
            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'Los datos del área se han actualizado correctamente.'
                    : 'El nueva áre ha sido registrado en el catálogo.'
            )

            // 4. Redirigimos o limpiamos el formulario
            if (submitType === 'save') {
                navigate("/catalogs/area-cat/")
            } else if (submitType === 'create_another') {
                form.reset({
                    name: "",
                    description: "",
                })
            }

        } catch (error: any) {
            const errorMessage = error?.data?.message || 'Ocurrió un problema al intentar guardar la información.'
            showErrorAlert('No se pudo guardar', errorMessage)
        }
    }

    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Preparando la información del áre para su edición.">
                <div className="flex justify-center items-center h-64 text-muted-foreground font-medium">
                    Cargando los detalles del áre...
                </div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout
            title={isEditMode ? "Modificar Área" : "Nueva Área"}
            description={isEditMode ? "Actualiza los detalles del áre seleccionado en el sistema." : "Registra un nuevo áre para utilizarlo en tu catálogo."}
        >
            <div className="px-4 lg:px-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handlePreSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Detalles del Área" : "Información del Área"}</CardTitle>
                                <CardDescription>Completa los campos requeridos para configurar este registro.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator className="mb-8" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput
                                        control={form.control}
                                        name="name"
                                        label="Nombre del Área"
                                        placeholder="Ej. Activo, En Progreso, Cancelado..."
                                        className="uppercase"
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="description"
                                        label="Descripción (Opcional)"
                                        placeholder="Añade una breve explicación sobre el uso de este área..."
                                        className="uppercase"
                                        isTextarea
                                    />
                                </div>
                                <FormActionButtons
                                    isEditMode={isEditMode}
                                    isSaving={isSaving}
                                    submitType={submitType}
                                    setSubmitType={setSubmitType}
                                    onCancel={() => navigate("/catalogs/area-cat/")}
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
                    actionText={isEditMode ? "actualizar la información del áre" : "agregar un nueva áre"}
                    reasonOptions={STATUS_REASON_OPTIONS}
                />
            </div>
        </BaseLayout>
    )
}