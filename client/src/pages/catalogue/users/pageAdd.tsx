"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useSelector } from "react-redux" // <--- IMPORTANTE
import { BaseLayout } from "@/components/layouts/base-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card"
import { FormInput } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  useGetRolesSelectQuery,
  usePostUserMutation,
  usePutUserMutation,
  useGetUserByIdQuery
} from '@/services/users.services'
import { useGetStatusSelectQuery } from '@/services/base.services'
import { selectCurrentRole } from "@/app/states/auth" // <--- AJUSTA ESTA RUTA A TU ARCHIVO
import { Upload, User } from "lucide-react"
import { useRef, useState, useEffect, useMemo } from "react"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useNavigate, useParams } from "react-router-dom"
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

// --- ESQUEMA DINÁMICO ---
const getUserSchema = (isEditMode: boolean) => {
  return z.object({
    username: z.string().min(1, "EL NOMBRE ES OBLIGATORIO"),
    email: z.string().email("CORREO ELECTRÓNICO INVÁLIDO"),
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
    roles: z.array(z.string()).min(1, "DEBES SELECCIONAR AL MENOS UN PERMISO"),
    status: z.string().min(1, "EL status ES OBLIGATORIO"),
    isSuperuser: z.boolean(),
  }).superRefine((data, ctx) => {
    if (!isEditMode && (!data.password || data.password.length === 0)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "LA CONTRASEÑA ES OBLIGATORIA", path: ["password"] });
    }
    if (data.password) {
      if (data.password.length < 8) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "MÍNIMO 8 CARACTERES", path: ["password"] });
      if (!/[A-Z]/.test(data.password)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "DEBE TENER UNA MAYÚSCULA", path: ["password"] });
      if (!/[0-9]/.test(data.password)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "DEBE TENER UN NÚMERO", path: ["password"] });
      if (data.password !== data.confirmPassword) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "LAS CONTRASEÑAS NO COINCIDEN", path: ["confirmPassword"] });
    }
  });
};

type UserFormValues = z.infer<ReturnType<typeof getUserSchema>>

export default function UserSettingsPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditMode = Boolean(id)

  // --- LÓGICA DE PERMISOS ---
  const userRoles = useSelector(selectCurrentRole) || []
  // Verificamos si es ADMINISTRADOR (funciona si es array de strings o de objetos con propiedad name/label)
  const isAdmin = useMemo(() => {
    return userRoles.some((role: any) =>
      (typeof role === 'string' ? role : (role.name || role.label || "")) === 'ADMINISTRADOR'
    )
  }, [userRoles])

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')

  const formSchema = useMemo(() => getUserSchema(isEditMode), [isEditMode])
  const form = useForm<UserFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      roles: [],
      status: "",
      isSuperuser: false,
    },
  })

  const { data: rolesData = [] } = useGetRolesSelectQuery({})
  const { data: statusData = [] } = useGetStatusSelectQuery({})
  const { data: userDataResponse, isLoading: isFetchingUser } = useGetUserByIdQuery(id, { skip: !isEditMode })

  const [postUser, { isLoading: isCreating }] = usePostUserMutation()
  const [putUser, { isLoading: isUpdating }] = usePutUserMutation()
  const isSaving = isCreating || isUpdating

  useEffect(() => {
    if (isEditMode && userDataResponse?.data) {
      const userData = userDataResponse.data;
      form.reset({
        username: userData.username || "",
        email: userData.email || "",
        password: "",
        confirmPassword: "",
        roles: userData.roles?.map((r: any) => String(r.value)) || [],
        status: userData.status ? String(userData.status.value) : "",
        isSuperuser: userData.is_superuser || false,
      });
      if (userData.avatar) setProfileImage(userData.avatar);
    }
  }, [isEditMode, userDataResponse, form])

  async function onSubmit(data: UserFormValues) {
    const formData = new FormData()
    formData.append('username', data.username)
    formData.append('email', data.email)
    if (data.password) formData.append('password', data.password)
    if (data.status) formData.append('status', data.status)
    formData.append('is_superuser', String(data.isSuperuser))
    data.roles.forEach((roleId) => formData.append('roles', roleId))
    if (avatarFile) formData.append('avatar', avatarFile)

    try {
      if (isEditMode) {
        await putUser({ id, data: formData }).unwrap()
      } else {
        await postUser(formData).unwrap()
      }

      await showSuccessAlert(
        '¡Guardado exitoso!',
        isEditMode ? 'El usuario se actualizó correctamente.' : 'El usuario se registró correctamente.'
      )

      if (submitType === 'save') {
        navigate("/users-cat/")
      } else if (submitType === 'create_another') {
        if (isEditMode) {
          navigate("/users-cat/add")
        } else {
          form.reset()
          setProfileImage(null)
        }
      }
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'No se pudo guardar la información.'
      showErrorAlert('¡Ups! Algo falló', errorMessage)
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      const reader = new FileReader()
      reader.onload = (e) => setProfileImage(e.target?.result as string)
      reader.readAsDataURL(file)
    }
  }

  if (isEditMode && isFetchingUser) {
    return (
      <BaseLayout title="Cargando..." description="Obteniendo datos del usuario">
        <div className="flex justify-center items-center h-64">Cargando información...</div>
      </BaseLayout>
    )
  }

  return (
    <BaseLayout
      title={isEditMode ? "Editar Usuario" : "Crear Usuario"}
      description={isEditMode ? "Modifica la información del usuario" : "Agrega un nuevo usuario"}
    >
      <div className="px-4 lg:px-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>{isEditMode ? "Edición de perfil" : "Configuración de perfil"}</CardTitle>
                <CardDescription>Actualiza la información y permisos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <Avatar className="h-20 w-20 rounded-lg">
                    <AvatarImage src={profileImage || undefined} />
                    <AvatarFallback className="bg-muted">
                      <User className="h-12 w-12 text-muted-foreground" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2">
                      <Button variant="default" size="sm" onClick={() => fileInputRef.current?.click()} type="button">
                        <Upload className="mr-2 h-4 w-4" /> SUBIR NUEVA FOTO
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => { setProfileImage(null); setAvatarFile(null); }} type="button">
                        RESTABLECER
                      </Button>
                    </div>
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </div>

                <Separator className="mb-10" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormInput control={form.control} name="username" label="Nombre" placeholder="Nombre" />
                  <FormInput control={form.control} name="email" label="Correo" type="email" placeholder="Correo" />
                  <FormInput control={form.control} name="password" label="Contraseña" type="password" />
                  <FormInput control={form.control} name="confirmPassword" label="Confirmar" type="password" />
                  <FormInput control={form.control} name="roles" label="Roles" options={rolesData} multiple />
                  <FormInput control={form.control} name="status" label="Status" options={statusData} />

                  {/* CAMPO PROTEGIDO: Solo ADMIN puede cambiarlo */}
                  <FormField
                    control={form.control}
                    name="isSuperuser"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className={!isAdmin ? "text-muted-foreground" : ""}>
                          Es super usuario {!isAdmin && "(Solo Administradores)"}
                        </FormLabel>
                        <FormControl>
                          <div
                            className={cn(
                              "flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-sm uppercase transition-all",
                              isAdmin ? "cursor-pointer hover:bg-accent/50" : "cursor-not-allowed opacity-60 bg-zinc-50"
                            )}
                            onClick={() => isAdmin && field.onChange(!field.value)}
                          >
                            <span >
                              {field.value ? "Sí, con acceso total" : "No"}
                            </span>
                            <div
                              className={cn(
                                "inline-flex h-5 w-9 items-center rounded-full border-2 border-transparent transition-colors",
                                field.value ? 'bg-zinc-900' : 'bg-zinc-200'
                              )}
                            >
                              <span className={cn(
                                "block h-4 w-4 rounded-full bg-white transition-transform shadow-sm",
                                field.value ? 'translate-x-4' : 'translate-x-0'
                              )} />
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-6 border-t mt-8">
                  <Button
                    type="submit"
                    disabled={isSaving}
                    onClick={() => setSubmitType('save')}
                    className="uppercase px-8 bg-zinc-900 text-white"
                  >
                    {isSaving && submitType === 'save' ? "PROCESANDO..." : "GUARDAR"}
                  </Button>

                  <Button
                    type="submit"
                    variant="outline"
                    disabled={isSaving}
                    onClick={() => setSubmitType('create_another')}
                    className="uppercase px-6"
                  >
                    {isEditMode ? "ACTUALIZAR Y OTRO" : "GUARDAR Y OTRO"}
                  </Button>

                  <Button variant="ghost" type="button" onClick={() => navigate("/users-cat/")} className="uppercase px-6 ml-auto">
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