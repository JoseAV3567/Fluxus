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
    usePostPositionMutation,
    usePutPositionMutation,
    useGetPositionByIdQuery,
} from '@/services/position.services'

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    name: z.string().min(1, "El nombre del puesto es obligatorio."),
    code: z.string().optional(),
    description: z.string().optional(),
})

type PositionFormValues = z.infer<typeof formSchema>

export default function PositionSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "SISTEMA";

    // -*- ESTADOS LOCALES -*-
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')

    // -*- ESTADOS DEL MODAL -*-
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<PositionFormValues | null>(null);

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<PositionFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            code: "",
            description: "",
        },
    })

    // -*- HOOKS DE API -*-
    const { data: positionDataResponse, isLoading: isFetching } = useGetPositionByIdQuery(id, { skip: !isEditMode })
    const [postPosition, { isLoading: isCreating }] = usePostPositionMutation()
    const [putPosition, { isLoading: isUpdating }] = usePutPositionMutation()

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {
        if (isEditMode && positionDataResponse) {
            form.reset({
                name: positionDataResponse.name || "",
                code: positionDataResponse.code || "",
                description: positionDataResponse.description || "",
            });
        }
    }, [isEditMode, positionDataResponse, form])

    // -*- PASO 1: INTERCEPTAMOS EL ENVÍO DEL FORMULARIO -*-
    function handlePreSubmit(data: PositionFormValues) {
        setPendingFormData(data);
        setIsAuthModalOpen(true);
    }

    // -*- PASO 2: EJECUTAMOS EL GUARDADO DESPUÉS DE LA FIRMA -*-
    async function handleConfirmAction(authData: AuthFormValues) {
        if (!pendingFormData) return;

        // 1. Cerramos el modal inmediatamente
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
                await putPosition({ id, data: payloadToSubmit }).unwrap()
            } else {
                await postPosition(payloadToSubmit).unwrap()
            }

            // 3. Mostramos la alerta de éxito
            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'Los datos del puesto se han actualizado correctamente.'
                    : 'El nuevo puesto ha sido registrado en el catálogo.'
            )

            // 4. Redirigimos o limpiamos el formulario según el submitType
            if (submitType === 'save') {
                navigate("/position-cat/")
            } else if (submitType === 'create_another') {
                form.reset({
                    name: "",
                    code: "",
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
            <BaseLayout title="Cargando..." description="Obteniendo información del puesto...">
                <div className="flex justify-center items-center h-64 text-muted-foreground">
                    Cargando información...
                </div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout
            title={isEditMode ? "Editar Puesto" : "Crear Puesto"}
            description="Gestiona la información y los detalles de los puestos del sistema."
        >
            <div className="px-4 lg:px-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handlePreSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Modificar Puesto" : "Nuevo Puesto"}</CardTitle>
                                <CardDescription>Define la información detallada del puesto.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator className="mb-8" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput
                                        control={form.control}
                                        name="name"
                                        label="Nombre del puesto"
                                        placeholder="Ej. Desarrollador Frontend"
                                        className="uppercase"
                                        required
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="code"
                                        label="Código del puesto"
                                        placeholder="Ej. DP-0100"
                                        className="uppercase"
                                        required
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="description"
                                        label="Descripción"
                                        placeholder="Breve descripción de las responsabilidades del puesto"
                                        className="uppercase"
                                        isTextarea
                                        required
                                    />
                                </div>

                                <FormActionButtons
                                    isEditMode={isEditMode}
                                    isSaving={isSaving}
                                    submitType={submitType}
                                    setSubmitType={setSubmitType}
                                    onCancel={() => navigate("/position-cat/")}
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
                    actionText={isEditMode ? "actualizar la información del puesto" : "agregar un nuevo puesto"}
                />
            </div>
        </BaseLayout>
    )
}