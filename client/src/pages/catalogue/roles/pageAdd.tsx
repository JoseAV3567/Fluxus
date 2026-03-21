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

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    name: z.string().min(1, "EL NOMBRE DEL ROL ES OBLIGATORIO"),
    status: z.string().min(1, "EL ESTATUS ES REQUERIDO"),
    // Se cambia a array de strings o números para soportar el select múltiple
    permissions: z.array(z.union([z.string(), z.number()])).min(1, "DEBE SELECCIONAR AL MENOS UN PERMISO"),
})

type RoleFormValues = z.infer<typeof formSchema>

export default function RoleSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const [submitType, setSubmitType] = useState<'save' | 'create_another'>('save')

    // -*- CONFIGURACIÓN DEL FORMULARIO -*-
    const form = useForm<RoleFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            status: "",
            permissions: [], // Inicializado como array vacío
        },
    })

    // -*- HOOKS DE API -*-
    const { data: roleDataResponse, isLoading: isFetching } = useGetRolesByIdQuery(id)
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

    // -*- MANEJO DEL ENVÍO -*-
    async function onSubmit(data: RoleFormValues) {
        try {
            if (isEditMode) {
                await putRole({ id, data }).unwrap()
            } else {
                await postRole(data).unwrap()
            }

            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode
                    ? 'El rol se ha actualizado correctamente.'
                    : 'El nuevo rol ha sido registrado.'
            )

            if (submitType === 'save') {
                navigate("/roles-cat/") // Ajusta la ruta según tu proyecto
            } else {
                if (isEditMode) {
                    navigate("/roles-cat/add")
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
            <BaseLayout title="Cargando..." description="Obteniendo información del rol">
                <div className="flex justify-center items-center h-64 text-muted-foreground">
                    Cargando...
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
                    <form onSubmit={form.handleSubmit(onSubmit)}>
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
                                            multiple // Asegúrate que tu componente FormInput maneje este prop
                                        />
                                    </div>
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
                                        onClick={() => navigate("/employees/")}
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