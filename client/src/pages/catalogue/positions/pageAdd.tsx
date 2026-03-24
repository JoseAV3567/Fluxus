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

    const [submitType, setSubmitType] = useState<'save' | 'create_another'>('save')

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
    const { data: positionDataResponse, isLoading: isFetching } = useGetPositionByIdQuery(id)
    const [postPosition, { isLoading: isCreating }] = usePostPositionMutation()
    const [putPosition, { isLoading: isUpdating }] = usePutPositionMutation()
    console.log(positionDataResponse)

    const isSaving = isCreating || isUpdating

    // -*- CARGA DE DATOS PARA EDICIÓN -*-
    useEffect(() => {
        if (isEditMode && positionDataResponse) {
            form.reset({
                name: positionDataResponse?.name || "",
                code: positionDataResponse?.code || "",
                description: positionDataResponse?.description || "",
            });
        }
    }, [isEditMode, positionDataResponse, form])

    // -*- MANEJO DEL ENVÍO -*-
    async function onSubmit(data: PositionFormValues) {
        try {
            if (isEditMode) {
                await putPosition({ id, data }).unwrap()
            } else {
                await postPosition(data).unwrap()
            }

            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'El puesto se ha actualizado correctamente.'
                    : 'El nuevo puesto ha sido registrado exitosamente.'
            )

            if (submitType === 'save') {
                navigate("/position-cat/")
            } else {
                if (isEditMode) {
                    navigate("/position-cat/add")
                } else {
                    form.reset()
                }
            }

        } catch (error: any) {
            const errorMessage = error?.data?.message || 'Ocurrió un error al procesar la solicitud.'
            showErrorAlert('Error', errorMessage)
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
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <Card>
                            <CardHeader>
                                <CardTitle>{isEditMode ? "Modificar Puesto" : "Nuevo Puesto"}</CardTitle>
                                <CardDescription>Define la información detallada del puesto.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <Separator />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormInput
                                        control={form.control}
                                        name="name"
                                        label="Nombre del puesto"
                                        placeholder="Ej. Desarrollador Frontend"
                                        required
                                    />
                                    <FormInput
                                        control={form.control}
                                        name="code"
                                        label="Código del puesto"
                                        placeholder="Ej. DP-0100"
                                        required

                                    />
                                    <FormInput
                                        control={form.control}
                                        name="description"
                                        label="Descripción"
                                        placeholder="Breve descripción de las responsabilidades del puesto"
                                        isTextarea
                                        required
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
                                        onClick={() => navigate("/position-cat/")}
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