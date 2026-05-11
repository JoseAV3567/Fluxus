"use client"

// ==========================================
// NO TOCAR: IMPORTACIONES PRINCIPALES
// ==========================================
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

// ==========================================
// NO TOCAR: IMPORTACIONES DE AUDITORÍA Y REDUX
// ==========================================
import { SecurityAuthModal } from "@/components/modals/security-auth-modal"
import type { AuthFormValues } from "@/components/modals/security-auth-modal"
import { selectCurrentUser } from "@/app/states/auth"
import { useSelector } from "react-redux"

// -*- ENDPOINTS Y SERVICIOS -*-
import {
    useGetGenericNameByIdQuery,
    usePostGenericNameMutation,
    usePutGenericNameMutation
} from '@/services/sample-reception.services'

// ==========================================
// NO TOCAR: OPCIONES DE MOTIVOS DE AUDITORÍA
// ==========================================
const GENERIC_NAME_REASON_OPTIONS = [
    { value: "CREACIÓN DE NOMBRE GENÉRICO", label: "CREACIÓN DE NOMBRE GENÉRICO" },
    { value: "ACTUALIZACIÓN DE NOMBRE GENÉRICO", label: "ACTUALIZACIÓN DE NOMBRE GENÉRICO" },
    { value: "CORRECCIÓN DE DATOS", label: "CORRECCIÓN DE DATOS" }
];

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    name: z.string().min(1, "EL NOMBRE GENÉRICO ES OBLIGATORIO"),
})

type GenericNameFormValues = z.infer<typeof formSchema>

export default function GenericNameSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    // ==========================================
    // NO TOCAR: USUARIO ACTUAL PARA AUDITORÍA
    // ==========================================
    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "SISTEMA";

    // -*- ESTADOS LOCALES -*-
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')

    // ==========================================
    // NO TOCAR: ESTADOS DEL MODAL DE AUDITORÍA
    // ==========================================
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<GenericNameFormValues | null>(null);

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<GenericNameFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
        },
    })

    // -*- HOOKS DE API -*-
    const { data: genericNameResponse, isLoading: isFetching } = useGetGenericNameByIdQuery(id, { skip: !isEditMode })
    const [postGenericName, { isLoading: isCreating }] = usePostGenericNameMutation()
    const [putGenericName, { isLoading: isUpdating }] = usePutGenericNameMutation()

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {
        // CORRECCIÓN: Se quitó el .data para arreglar el autocompletado
        if (isEditMode && genericNameResponse) {
            form.reset({
                name: genericNameResponse.name || "",
            });
        }
    }, [isEditMode, genericNameResponse, form])

    // ==========================================
    // NO TOCAR: LÓGICA DE INTERCEPCIÓN DE ENVÍO
    // ==========================================
    function handlePreSubmit(data: GenericNameFormValues) {
        setPendingFormData(data);
        setIsAuthModalOpen(true);
    }

    // ==========================================
    // NO TOCAR: EJECUCIÓN Y GUARDADO DE AUDITORÍA
    // ==========================================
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

            if (isEditMode) {
                await putGenericName({ id, data: payloadToSubmit }).unwrap()
            } else {
                await postGenericName(payloadToSubmit).unwrap()
            }

            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'El nombre genérico se ha actualizado correctamente.'
                    : 'El nuevo nombre genérico ha sido registrado.'
            )

            if (submitType === 'save') {
                navigate("/catalogs/generic-names-cat/")
            } else if (submitType === 'create_another') {
                if (isEditMode) {
                    navigate("/catalogs/generic-names-cat/add")
                } else {
                    form.reset({
                        name: "",
                    })
                }
            }

        } catch (error: any) {
            const errorMessage = error?.data?.error || 'No se pudo guardar la información.'
            showErrorAlert('Error', errorMessage)
        }
    }
    // ==========================================
    // FIN SECCIÓN NO TOCAR
    // ==========================================

    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Obteniendo información del nombre genérico">
                <div className="flex justify-center items-center h-64 text-muted-foreground">
                    Cargando los detalles...
                </div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout
            title={isEditMode ? "Editar Nombre Genérico" : "Crear Nombre Genérico"}
            description="Gestiona la información del catálogo de nombres genéricos."
        >
            <div className="px-4 lg:px-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handlePreSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Modificar Nombre Genérico" : "Nuevo Nombre Genérico"}</CardTitle>
                                <CardDescription>Define el nombre para este registro.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="md:col-span-2">
                                        {/* PUEDES MODIFICAR LOS CAMPOS DEL FORMULARIO AQUÍ */}
                                        <FormInput
                                            control={form.control}
                                            name="name"
                                            label="Nombre Genérico"
                                            placeholder="Ej. PARACETAMOL"
                                        />
                                    </div>
                                </div>

                                <FormActionButtons
                                    isEditMode={isEditMode}
                                    isSaving={isSaving}
                                    submitType={submitType}
                                    setSubmitType={setSubmitType}
                                    onCancel={() => navigate("/catalogs/generic-names-cat/")}
                                />
                            </CardContent>
                        </Card>
                    </form>
                </Form>

                {/* NO TOCAR: COMPONENTE DE MODAL DE AUDITORÍA */}
                <SecurityAuthModal
                    isOpen={isAuthModalOpen}
                    onClose={() => setIsAuthModalOpen(false)}
                    onSuccess={handleConfirmAction}
                    isParentLoading={isSaving}
                    actionText={isEditMode ? "actualizar la información del nombre genérico" : "agregar un nuevo nombre genérico"}
                    reasonOptions={GENERIC_NAME_REASON_OPTIONS}
                />
            </div>
        </BaseLayout>
    )
}