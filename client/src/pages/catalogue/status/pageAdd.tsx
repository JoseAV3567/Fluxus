"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { BaseLayout } from "@/components/layouts/base-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card"
import { FormInput } from "@/components/ui/input"
import { Form } from "@/components/ui/form"
import { Save, PlusCircle } from "lucide-react"
import { useState, useEffect } from "react"
import { Separator } from "@/components/ui/separator"
import { useNavigate, useParams } from "react-router-dom"
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

// -*- ENDPOINTS Y SERVICIOS -*-
import {
    usePostStatusMutation,
    usePutStatusMutation,
    useGetStatusByIdQuery
} from '@/services/base.services'

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    name: z.string().min(1, "EL NOMBRE DEL ESTATUS ES OBLIGATORIO"),
    description: z.string().optional(),
})

type StatusFormValues = z.infer<typeof formSchema>

export default function StatusSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    // -*- ESTADOS LOCALES -*-
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<StatusFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            description: "",
        },
    })

    // -*- HOOKS DE API -*-
    const { data: statusDataResponse, isLoading: isFetching } = useGetStatusByIdQuery(id)
    const [postStatus, { isLoading: isCreating }] = usePostStatusMutation()
    const [putStatus, { isLoading: isUpdating }] = usePutStatusMutation()

    console.log(statusDataResponse?.name)

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {

        if (isEditMode && statusDataResponse) {
            form.reset({
                name: statusDataResponse.name || "",
                description: statusDataResponse.description || "",
            });
        }
    }, [isEditMode, statusDataResponse, form])

    // -*- MANEJO DEL ENVÍO DEL FORMULARIO -*-
    async function onSubmit(data: StatusFormValues) {
        try {
            if (isEditMode) {
                await putStatus({ id, data }).unwrap()
            } else {
                await postStatus(data).unwrap()
            }

            // -*- ALERTA DE ÉXITO -*-
            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'Los datos del estatus se han actualizado correctamente.'
                    : 'El nuevo estatus ha sido registrado en el catálogo.'
            )

            // -*- LÓGICA DE REDIRECCIÓN -*-
            if (submitType === 'save') {
                navigate("/status-cat/")
            } else if (submitType === 'create_another') {
                if (isEditMode) {
                    navigate("/status-cat/add")
                } else {
                    form.reset()
                }
            }

        } catch (error: any) {
            // -*- ALERTA DE ERROR -*-
            const errorMessage = error?.data?.message || 'Ocurrió un problema al intentar guardar la información. Por favor, verifica los datos.'
            showErrorAlert('No se pudo guardar', errorMessage)
        }
    }

    // -*- PANTALLA DE CARGA INICIAL -*-
    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Preparando la información del estatus">
                <div className="flex justify-center items-center h-64 text-muted-foreground font-medium">
                    Cargando los detalles del estatus...
                </div>
            </BaseLayout>
        )
    }

    // -*- RENDERIZADO PRINCIPAL -*-
    return (
        <BaseLayout
            title={isEditMode ? "Modificar Estatus" : "Nuevo Estatus"}
            description={isEditMode ? "Actualiza los detalles del estatus seleccionado en el sistema." : "Registra un nuevo estatus para utilizarlo en tu catálogo."}
        >
            <div className="px-4 lg:px-6">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Detalles del Estatus" : "Información del Estatus"}</CardTitle>
                                <CardDescription>Completa los campos requeridos para configurar este registro.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator className="mb-8" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput
                                        control={form.control}
                                        name="name"
                                        label="Nombre del Estatus"
                                        placeholder="Ej. Activo, En Progreso, Cancelado..."
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="description"
                                        label="Descripción (Opcional)"
                                        placeholder="Añade una breve explicación sobre el uso de este estatus..."
                                        isTextarea
                                    />
                                </div>

                                {/* -*- BOTONES DE ACCIÓN -*- */}
                                <div className="flex flex-wrap items-center gap-3 pt-6 border-t mt-6">
                                    <Button
                                        type="submit"
                                        disabled={isSaving}
                                        onClick={() => setSubmitType('save')}
                                        className="uppercase px-8 bg-zinc-900 hover:bg-zinc-800 text-white shadow-sm"
                                    >
                                        {isSaving && submitType === 'save'
                                            ? "Guardando..."
                                            : <><Save className="w-4 h-4 mr-2" /> {isEditMode ? "Actualizar" : "Guardar"}</>}
                                    </Button>

                                    <Button
                                        type="submit"
                                        variant="outline"
                                        disabled={isSaving}
                                        onClick={() => setSubmitType('create_another')}
                                        className="uppercase px-6 border-zinc-300 hover:bg-zinc-50"
                                    >
                                        {isSaving && submitType === 'create_another'
                                            ? "Procesando..."
                                            : <><PlusCircle className="w-4 h-4 mr-2" /> Guardar y Registrar Otro</>}
                                    </Button>

                                    <Button
                                        variant="ghost"
                                        type="button"
                                        disabled={isSaving}
                                        onClick={() => navigate("/status-cat/")}
                                        className="uppercase px-6 ml-auto text-muted-foreground hover:text-destructive"
                                    >
                                        Cancelar
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </Form>
            </div>
        </BaseLayout>
    )
}