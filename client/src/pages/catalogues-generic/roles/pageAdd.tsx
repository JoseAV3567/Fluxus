"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { BaseLayout } from "@/components/layouts/base-layout"
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card"
import { FormInput } from "@/components/ui/input"
import { Form } from "@/components/ui/form"
import { FormActionButtons } from "@/components/form-action-buttons"
import { useState, useEffect } from "react"
import { Separator } from "@/components/ui/separator"
import { useNavigate, useParams } from "react-router-dom"
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

// -*- IMPORTACIONES DE AUDITORÍA Y REDUX -*-
import { SecurityAuthModal } from "@/components/modals/security-auth-modal"
import type { AuthFormValues } from "@/components/modals/security-auth-modal"
import { selectCurrentUser } from "@/app/states/auth"
import { useSelector } from "react-redux"

// -*- ENDPOINTS Y SERVICIOS -*-
import {
    usePostRolesMutation,
    usePutRolesMutation,
    useGetRolesByIdQuery,
} from '@/services/roles.services'

import {
    useGetStatusSelectQuery
} from '@/services/base.services'
import {
    useGetPermissionSelectQuery
} from '@/services/permissions.services'

// -*- OPCIONES DE MOTIVOS ESPECÍFICAS PARA ROLES -*-
const ROLE_REASON_OPTIONS = [
    { value: "CREACIÓN DE ROL", label: "CREACIÓN DE ROL" },
    { value: "ACTUALIZACIÓN DE ROL", label: "ACTUALIZACIÓN DE ROL" },
    { value: "MODIFICACIÓN DE PERMISOS", label: "MODIFICACIÓN DE PERMISOS" },
    { value: "CAMBIO DE ESTATUS", label: "CAMBIO DE ESTATUS" },
    { value: "CORRECCIÓN DE DATOS", label: "CORRECCIÓN DE DATOS" }
];

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    name: z.string().min(1, "EL NOMBRE DEL ROL ES OBLIGATORIO"),
    status: z.string().min(1, "EL ESTATUS ES REQUERIDO"),
    permissions: z.array(z.union([z.string(), z.number()])).min(1, "DEBE SELECCIONAR AL MENOS UN PERMISO"),
})

type RoleFormValues = z.infer<typeof formSchema>

export default function RoleSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    // -*- USUARIO ACTUAL PARA AUDITORÍA -*-
    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "SISTEMA";

    // -*- ESTADOS LOCALES -*-
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')

    // -*- ESTADOS DEL MODAL DE AUDITORÍA -*-
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<RoleFormValues | null>(null);

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<RoleFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            status: "",
            permissions: [],
        },
    })

    // -*- HOOKS DE API -*-
    const { data: roleDataResponse, isLoading: isFetching } = useGetRolesByIdQuery(id, { skip: !isEditMode })
    const [postRole, { isLoading: isCreating }] = usePostRolesMutation()
    const [putRole, { isLoading: isUpdating }] = usePutRolesMutation()

    const { data: statusOptions = [] } = useGetStatusSelectQuery({})
    const { data: permissionsOptions = [] } = useGetPermissionSelectQuery({})

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {
        if (isEditMode && roleDataResponse?.data) {
            const rawPermissions = roleDataResponse.data.permissions_detail || [];
            const permissionIds = Array.isArray(rawPermissions)
                ? rawPermissions.map((p: any) => (typeof p === 'object' ? p.id.toString() : p.toString()))
                : [];

            form.reset({
                name: roleDataResponse.data.name || "",
                status: roleDataResponse.data.status?.toString() || "",
                permissions: permissionIds,
            });
        }
    }, [isEditMode, roleDataResponse, form])

    // -*- PASO 1: INTERCEPTAR EL ENVÍO -*-
    function handlePreSubmit(data: RoleFormValues) {
        setPendingFormData(data);
        setIsAuthModalOpen(true);
    }

    // -*- PASO 2: EJECUTAR EL GUARDADO DESPUÉS DE LA FIRMA -*-
    async function handleConfirmAction(authData: AuthFormValues) {
        if (!pendingFormData) return;

        setIsAuthModalOpen(false);

        try {
            // Mezclamos la data del formulario con la data de auditoría
            const payloadToSubmit = {
                ...pendingFormData,
                audit_change_reason: authData.reason,
                audit_notes: authData.notes,
                audit_user: currentUserName,
            };

            if (isEditMode) {
                await putRole({ id, data: payloadToSubmit }).unwrap()
            } else {
                await postRole(payloadToSubmit).unwrap()
            }

            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'El rol se ha actualizado correctamente.'
                    : 'El nuevo rol ha sido registrado.'
            )

            // Manejo de la redirección o limpieza basado en el botón clickeado
            if (submitType === 'save') {
                navigate("/roles-cat/")
            } else if (submitType === 'create_another') {
                if (isEditMode) {
                    navigate("/roles-cat/add")
                } else {
                    form.reset({
                        name: "",
                        status: "",
                        permissions: [],
                    })
                }
            }

        } catch (error: any) {
            const errorMessage = error?.data?.error || 'No se pudo guardar la información.'
            showErrorAlert('Error', errorMessage)
        }
    }

    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Obteniendo información del rol">
                <div className="flex justify-center items-center h-64 text-muted-foreground">
                    Cargando los detalles del rol...
                </div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout
            title={isEditMode ? "Editar Rol" : "Crear Rol"}
            description="Gestiona los nombres, estados y permisos asignados a los roles."
        >
            <div className="px-4 lg:px-6">
                <Form {...form}>
                    {/* Cambiamos el onSubmit directo por la intercepción */}
                    <form onSubmit={form.handleSubmit(handlePreSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Modificar Rol" : "Nuevo Rol"}</CardTitle>
                                <CardDescription>Define el nombre, estado y permisos del rol.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput
                                        control={form.control}
                                        name="name"
                                        label="Nombre del Rol"
                                        placeholder="Ej. ADMINISTRADOR"
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="status"
                                        label="Estatus"
                                        placeholder="Seleccione un estado..."
                                        options={statusOptions}
                                    />
                                    <div className="md:col-span-2">
                                        <FormInput
                                            control={form.control}
                                            name="permissions"
                                            label="Permisos Asignados"
                                            placeholder="Seleccione uno o más permisos..."
                                            options={permissionsOptions}
                                            multiple
                                        />
                                    </div>
                                </div>

                                <FormActionButtons
                                    isEditMode={isEditMode}
                                    isSaving={isSaving}
                                    submitType={submitType}
                                    setSubmitType={setSubmitType}
                                    onCancel={() => navigate("/roles-cat/")} // Ajusté la ruta de cancelación al catálogo de roles
                                />
                            </CardContent>
                        </Card>
                    </form>
                </Form>

                {/* MODAL DE SEGURIDAD PARA AUDITORÍA */}
                <SecurityAuthModal
                    isOpen={isAuthModalOpen}
                    onClose={() => setIsAuthModalOpen(false)}
                    onSuccess={handleConfirmAction}
                    isParentLoading={isSaving}
                    actionText={isEditMode ? "actualizar la información del rol" : "agregar un nuevo rol"}
                    reasonOptions={ROLE_REASON_OPTIONS} // <-- AQUÍ SE PASA EL ARREGLO
                />
            </div>
        </BaseLayout>
    )
}