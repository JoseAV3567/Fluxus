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
    usePostDepartmentMutation,
    usePutDepartmentMutation,
    useGetDepartmentByIdQuery,
} from '@/services/department.services' // Ajustado al servicio de departamentos

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    name: z.string().min(1, "El nombre del departamento es obligatorio."),
    description: z.string().optional().nullable(),
    // Nota: El campo "parent" del JSON se omitió aquí. Si lo necesitas, sería un z.number().optional().nullable()
})

type DepartmentFormValues = z.infer<typeof formSchema>

export default function DepartmentSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "SISTEMA";

    // -*- ESTADOS LOCALES -*-
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')

    // -*- ESTADOS DEL MODAL -*-
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<DepartmentFormValues | null>(null);

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<DepartmentFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            description: "",
        },
    })

    // -*- HOOKS DE API -*-
    const { data: departmentDataResponse, isLoading: isFetching } = useGetDepartmentByIdQuery(id, { skip: !isEditMode })
    const [postDepartment, { isLoading: isCreating }] = usePostDepartmentMutation()
    const [putDepartment, { isLoading: isUpdating }] = usePutDepartmentMutation()

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {
        if (isEditMode && departmentDataResponse) {
            form.reset({
                name: departmentDataResponse.name || "",
                description: departmentDataResponse.description || "",
            });
        }
    }, [isEditMode, departmentDataResponse, form])

    // -*- PASO 1: INTERCEPTAMOS EL ENVÍO DEL FORMULARIO -*-
    function handlePreSubmit(data: DepartmentFormValues) {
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
                await putDepartment({ id, data: payloadToSubmit }).unwrap()
            } else {
                await postDepartment(payloadToSubmit).unwrap()
            }

            // 3. Mostramos la alerta de éxito
            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'Los datos del departamento se han actualizado correctamente.'
                    : 'El nuevo departamento ha sido registrado en el catálogo.'
            )

            // 4. Redirigimos o limpiamos el formulario según el submitType
            if (submitType === 'save') {
                navigate("/department-cat/") // Ajustado a la ruta de tu catálogo de departamentos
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
            <BaseLayout title="Cargando..." description="Obteniendo información del departamento...">
                <div className="flex justify-center items-center h-64 text-muted-foreground">
                    Cargando información...
                </div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout
            title={isEditMode ? "Editar Departamento" : "Crear Departamento"}
            description="Gestiona la información y los detalles de los departamentos del sistema."
        >
            <div className="px-4 lg:px-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handlePreSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Modificar Departamento" : "Nuevo Departamento"}</CardTitle>
                                <CardDescription>Define la información detallada del departamento.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator className="mb-8" />
                                <div className="grid grid-cols-1 gap-6">
                                    <FormInput
                                        control={form.control}
                                        name="name"
                                        label="Nombre del departamento"
                                        placeholder="Ej. GESTIÓN TÉCNICA"
                                        className="uppercase"
                                        required
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="description"
                                        label="Descripción"
                                        placeholder="Breve descripción de las funciones del departamento"
                                        className="uppercase"
                                        isTextarea
                                    />
                                </div>

                                <FormActionButtons
                                    isEditMode={isEditMode}
                                    isSaving={isSaving}
                                    submitType={submitType}
                                    setSubmitType={setSubmitType}
                                    onCancel={() => navigate("/department-cat/")}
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
                    actionText={isEditMode ? "actualizar la información del departamento" : "agregar un nuevo departamento"}
                />
            </div>
        </BaseLayout>
    )
}