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
    usePostPermissionMutation,
    usePutPermissionMutation,
    useGetPermissionByIdQuery,
} from '@/services/permissions.services'

import {
    useGetStatusSelectQuery
} from '@/services/base.services'

// -*- ESQUEMA DE VALIDACIÓN (Solo Name y Status) -*-
const formSchema = z.object({
    name: z.string().min(1, "EL NOMBRE DEL PERMISO ES OBLIGATORIO"),
    status: z.string().min(1, "EL ESTATUS ES REQUERIDO"),
})

type PermissionFormValues = z.infer<typeof formSchema>

export default function PermissionSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const [submitType, setSubmitType] = useState<'save' | 'create_another'>('save')

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<PermissionFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            status: "",
        },
    })

    // -*- HOOKS DE API -*-
    const { data: permissionDataResponse, isLoading: isFetching } = useGetPermissionByIdQuery(id)
    const [postPermission, { isLoading: isCreating }] = usePostPermissionMutation()
    const [putPermission, { isLoading: isUpdating }] = usePutPermissionMutation()
    const { data: statusOptions = [] } = useGetStatusSelectQuery({})
    console.log(permissionDataResponse)

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {
        if (isEditMode && permissionDataResponse) {
            form.reset({
                name: permissionDataResponse?.data?.name || "",
                status: permissionDataResponse?.data.status?.toString() || "",
            });
        }
    }, [isEditMode, permissionDataResponse, form])

    // -*- MANEJO DEL ENVÍO -*-
    async function onSubmit(data: PermissionFormValues) {
        try {
            if (isEditMode) {
                await putPermission({ id, data }).unwrap()
            } else {
                await postPermission(data).unwrap()
            }

            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'El permiso se ha actualizado correctamente.'
                    : 'El nuevo permiso ha sido registrado.'
            )

            if (submitType === 'save') {
                navigate("/permissions-cat/")
            } else {
                if (isEditMode) {
                    navigate("/permissions-cat/add")
                } else {
                    form.reset()
                }
            }

        } catch (error: any) {
            const errorMessage = error?.data?.message || 'Error al procesar la solicitud.'
            showErrorAlert('Error', errorMessage)
        }
    }

    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Obteniendo información del permiso">
                <div className="flex justify-center items-center h-64 text-muted-foreground">
                    Cargando...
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
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Modificar Permiso" : "Nuevo Permiso"}</CardTitle>
                                <CardDescription>Define el nombre y estado del permiso.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput
                                        control={form.control}
                                        name="name"
                                        label="Nombre del Permiso"
                                        placeholder="Ej. LECTURA"
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="status"
                                        label="Estatus"
                                        placeholder="Seleccione un estado..."
                                        options={statusOptions}
                                    />
                                </div>

                                {/* BOTONERA DE ACCIONES */}
                                <div className="flex flex-wrap items-center gap-3 pt-6 border-t mt-8">
                                    <Button
                                        type="submit"
                                        disabled={isSaving}
                                        onClick={() => setSubmitType('save')}
                                        className="uppercase px-8 bg-zinc-900 text-white hover:bg-zinc-800"
                                    >
                                        {isSaving && submitType === 'save'
                                            ? (isEditMode ? "ACTUALIZANDO..." : "GUARDANDO...")
                                            : <><Save className="w-4 h-4 mr-2" /> {isEditMode ? "ACTUALIZAR" : "GUARDAR"}</>
                                        }
                                    </Button>

                                    <Button
                                        type="submit"
                                        variant="outline"
                                        disabled={isSaving}
                                        onClick={() => setSubmitType('create_another')}
                                        className="uppercase px-6"
                                    >
                                        <PlusCircle className="w-4 h-4 mr-2" /> {isEditMode ? "ACTUALIZAR Y CREAR OTRO" : "GUARDAR Y OTRO"}
                                    </Button>

                                    <Button
                                        variant="ghost"
                                        type="button"
                                        onClick={() => navigate("/permissions-cat/")}
                                        className="uppercase px-6 ml-auto"
                                    >
                                        CANCELAR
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