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
import { useSelector } from "react-redux"
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

// -*- MODAL Y BOTONERA -*-
import { SecurityAuthModal, type AuthFormValues } from "@/components/modals/security-auth-modal"
import { FormActionButtons } from "@/components/form-action-buttons"
import { selectCurrentUser } from "@/app/states/auth"

// -*- ENDPOINTS Y SERVICIOS -*-
import {
    usePostPermissionMutation,
    usePutPermissionMutation,
    useGetPermissionByIdQuery,
} from '@/services/permissions.services'

import { useGetStatusSelectQuery } from '@/services/base.services'

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    name: z.string().min(1, "EL NOMBRE DEL PERMISO ES OBLIGATORIO"),
    status: z.string().min(1, "EL ESTATUS ES REQUERIDO"),
})

type PermissionFormValues = z.infer<typeof formSchema>

export default function PermissionSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    // --- AUDITORÍA Y USUARIO ---
    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "SISTEMA";

    // -*- ESTADOS LOCALES -*-
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<PermissionFormValues | null>(null);

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<PermissionFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            status: "",
        },
    })

    // -*- HOOKS DE API -*-
    const { data: permissionDataResponse, isLoading: isFetching } = useGetPermissionByIdQuery(id, { skip: !isEditMode })
    const [postPermission, { isLoading: isCreating }] = usePostPermissionMutation()
    const [putPermission, { isLoading: isUpdating }] = usePutPermissionMutation()
    const { data: statusOptions = [] } = useGetStatusSelectQuery({})

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {
        if (isEditMode && permissionDataResponse?.data) {
            form.reset({
                name: permissionDataResponse.data.name || "",
                status: permissionDataResponse.data.status?.toString() || "",
            });
        }
    }, [isEditMode, permissionDataResponse, form])

    // -*- PASO 1: INTERCEPTAR ENVÍO -*-
    function handlePreSubmit(data: PermissionFormValues) {
        setPendingFormData(data);
        setIsAuthModalOpen(true);
    }

    // -*- PASO 2: CONFIRMAR Y GUARDAR -*-
    async function handleConfirmAction(authData: AuthFormValues) {
        if (!pendingFormData) return;
        setIsAuthModalOpen(false);

        try {
            const payload = {
                ...pendingFormData,
                audit_change_reason: authData.reason,
                audit_notes: authData.notes,
                audit_user: currentUserName,
            };

            if (isEditMode) {
                await putPermission({ id, data: payload }).unwrap()
            } else {
                await postPermission(payload).unwrap()
            }

            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'El permiso se ha actualizado correctamente.'
                    : 'El nuevo permiso ha sido registrado.'
            )

            if (submitType === 'save') {
                navigate("/permissions-cat/")
            } else if (submitType === 'create_another') {
                if (isEditMode) {
                    navigate("/permissions-cat/add")
                } else {
                    form.reset({
                        name: "",
                        status: "",
                    })
                }
            }

        } catch (error: any) {
            const errorMessage = error?.data?.message || 'Error al procesar la solicitud.'
            showErrorAlert('No se pudo guardar', errorMessage)
        }
    }

    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Obteniendo información del permiso">
                <div className="flex justify-center items-center h-64 text-muted-foreground">
                    Cargando información del permiso...
                </div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout
            title={isEditMode ? "Editar Permiso" : "Crear Permiso"}
            description="Gestiona los nombres y estados de los permisos del sistema."
        >
            <div className="px-4 lg:px-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handlePreSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Modificar Permiso" : "Nuevo Permiso"}</CardTitle>
                                <CardDescription>Define el nombre y estado del permiso.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator className="mb-8" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput
                                        control={form.control}
                                        name="name"
                                        label="Nombre del Permiso"
                                        placeholder="Ej. LECTURA"
                                        className="uppercase"
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="status"
                                        label="Estatus"
                                        placeholder="Seleccione un estado..."
                                        options={statusOptions}
                                    />
                                </div>

                                <FormActionButtons
                                    isEditMode={isEditMode}
                                    isSaving={isSaving}
                                    submitType={submitType}
                                    setSubmitType={setSubmitType}
                                    onCancel={() => navigate("/permissions-cat/")}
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
                    actionText={isEditMode ? "actualizar la configuración del permiso" : "registrar un nuevo permiso"}
                />
            </div>
        </BaseLayout>
    )
}