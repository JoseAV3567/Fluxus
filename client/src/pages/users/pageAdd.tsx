"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { BaseLayout } from "@/components/layouts/base-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card"
import { FormInput } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
// IMPORTANTE: Asegúrate de tener usePutUserMutation en tus services para la edición
import {
  useGetRolesSelectQuery,
  usePostUserMutation,
  usePutUserMutation,
  useGetUserByIdQuery
} from '@/services/users.services'
import { useGetStatusSelectQuery } from '@/services/base.services'
import { Upload, User, Save, PlusCircle, RotateCcw } from "lucide-react"
import { useRef, useState, useEffect, useMemo } from "react"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useNavigate, useParams } from "react-router-dom" // <-- Añadimos useParams
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

// --- ESQUEMA DINÁMICO ---
// Lo convertimos en una función para hacer la contraseña obligatoria SOLO si estamos creando
const getUserSchema = (isEditMode: boolean) => {
  return z.object({
    username: z.string().min(1, "EL NOMBRE ES OBLIGATORIO"),
    email: z.string().email("CORREO ELECTRÓNICO INVÁLIDO"),
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
    roles: z.array(z.string()).min(1, "DEBES SELECCIONAR AL MENOS UN PERMISO"),
    estatus: z.string().optional(),
    isSuperuser: z.boolean(),
  }).superRefine((data, ctx) => {
    // Si estamos creando y no hay password
    if (!isEditMode && (!data.password || data.password.length === 0)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "LA CONTRASEÑA ES OBLIGATORIA", path: ["password"] });
    }
    // Si hay password (ya sea creando o editando), validamos las reglas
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
  // 1. Obtenemos el ID de la URL
  const { id } = useParams()
  const isEditMode = Boolean(id) // Si hay ID, es true (modo edición)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')

  // 2. Instanciamos el formulario usando el esquema dinámico
  const formSchema = useMemo(() => getUserSchema(isEditMode), [isEditMode])
  const form = useForm<UserFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      roles: [],
      estatus: "",
      isSuperuser: false,
    },
  })

  // 3. Consultas RTK Query
  const { data: rolesData = [] } = useGetRolesSelectQuery({})
  const { data: statusData = [] } = useGetStatusSelectQuery({})

  // Hacemos fetch del usuario SOLO si estamos en modo edición (skip: !isEditMode)
  const { data: userDataResponse, isLoading: isFetchingUser } = useGetUserByIdQuery(id)

  // Mutaciones para Crear o Editar
  const [postUser, { isLoading: isCreating, isSuccess: isPostSuccess, isError: isPostError, error: postError }] = usePostUserMutation()
  const [putUser, { isLoading: isUpdating, isSuccess: isPutSuccess, isError: isPutError, error: putError }] = usePutUserMutation()

  const isSaving = isCreating || isUpdating

  // --- POBLAR FORMULARIO EN MODO EDICIÓN ---
  useEffect(() => {
    // Verificamos que estamos en edición y que la data del JSON llegó
    if (isEditMode && userDataResponse?.data) {
      const userData = userDataResponse.data;

      // Mapeamos los datos del JSON al formulario
      form.reset({
        username: userData.username || "",
        email: userData.email || "",
        password: "", // Lo dejamos vacío por seguridad, a menos que quiera cambiarla
        confirmPassword: "",
        roles: userData.roles?.map((r: any) => String(r.value)) || [],
        estatus: userData.estatus ? String(userData.estatus.value) : "",
        isSuperuser: userData.is_superuser || false,
      });

      // Si tiene avatar guardado, lo seteamos
      if (userData.avatar) {
        // Asegúrate de concatenar la URL base de tu backend si el string viene como ruta relativa
        setProfileImage(userData.avatar);
      }
    }
  }, [isEditMode, userDataResponse, form])


  // --- VIGILANTES DE ÉXITO ---
  useEffect(() => {
    if (isPostSuccess || isPutSuccess) {
      showSuccessAlert(
        '¡Guardado exitoso!',
        isEditMode ? 'El usuario se actualizó correctamente.' : 'El usuario se registró correctamente en el sistema.'
      ).then(() => {
        if (submitType === 'save') {
          navigate("/users-cat/")
        } else if (submitType === 'create_another') {
          // Si estaba editando y le da a crear otro, lo mandamos a la ruta de creación
          if (isEditMode) {
            navigate("/users-cat/add")
          } else {
            form.reset()
            resetImage()
          }
        }
      })
    }
  }, [isPostSuccess, isPutSuccess, submitType, navigate, form, isEditMode])

  // --- VIGILANTES DE ERROR ---
  useEffect(() => {
    if (isPostError || isPutError) {
      const currentError = isPostError ? postError : putError
      const errorMessage = (currentError as any)?.data?.message || 'No se pudo guardar la información. Revisa los datos y vuelve a intentarlo.'
      showErrorAlert('¡Ups! Algo falló', errorMessage)
    }
  }, [isPostError, isPutError, postError, putError])


  // --- FUNCIÓN ONSUBMIT ---
  async function onSubmit(data: UserFormValues) {
    const formData = new FormData()
    formData.append('username', data.username)
    formData.append('email', data.email)

    // Solo enviamos la contraseña si fue escrita (útil en edición)
    if (data.password) formData.append('password', data.password)

    if (data.estatus) formData.append('estatus', data.estatus)
    formData.append('is_superuser', String(data.isSuperuser))
    data.roles.forEach((roleId) => formData.append('roles', roleId))
    if (avatarFile) formData.append('avatar', avatarFile)

    // Decidimos qué mutación lanzar según la URL
    if (isEditMode) {
      // Asumiendo que tu usePutUserMutation recibe { id, data }
      putUser({ id, data: formData })
    } else {
      postUser(formData)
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

  const resetImage = () => {
    setProfileImage(null)
    setAvatarFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  if (isEditMode && isFetchingUser) {
    return (
      <BaseLayout title="Cargando..." description="Obteniendo datos del usuario">
        <div className="flex justify-center items-center h-64">Cargando información del usuario...</div>
      </BaseLayout>
    )
  }

  return (
    <BaseLayout
      title={isEditMode ? "Editar Usuario" : "Crear Usuario"}
      description={isEditMode ? "Modifica la información del usuario seleccionado" : "Agrega un nuevo usuario al sistema"}
    >
      <div className="px-4 lg:px-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <Card>
              <CardHeader>
                <CardTitle>{isEditMode ? "Edición de perfil" : "Configuración de perfil"}</CardTitle>
                <CardDescription>Actualiza tu información personal y preferencias</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">

                <div className="flex items-center gap-6 ">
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
                      <Button variant="outline" size="sm" onClick={resetImage} type="button">
                        RESTABLECER
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">Formatos permitidos: JPG, GIF o PNG. Tamaño máximo de 800K</p>
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </div>

                <Separator className="mb-10" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormInput control={form.control} name="username" label="Nombre" placeholder="Ingresa tu nombre" />
                  <FormInput control={form.control} name="email" label="Correo electrónico" type="email" placeholder="Ingresa tu correo" />

                  {/* Textos descriptivos de contraseña para edición */}
                  <FormInput
                    control={form.control}
                    name="password"
                    label={isEditMode ? "Nueva Contraseña (Opcional)" : "Contraseña"}
                    type="password"
                    placeholder="Ingresa tu contraseña"
                  />
                  <FormInput
                    control={form.control}
                    name="confirmPassword"
                    label="Repetir Contraseña"
                    type="password"
                    placeholder="Repite tu contraseña"
                  />

                  <FormInput
                    control={form.control}
                    name="roles"
                    label="Permisos / Roles"
                    placeholder="Selecciona permisos..."
                    options={rolesData}
                    multiple
                  />

                  <FormInput
                    control={form.control}
                    name="estatus"
                    label="Estatus"
                    placeholder="Selecciona un estatus..."
                    options={statusData}
                  />

                  <FormField
                    control={form.control}
                    name="isSuperuser"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Es super usuario</FormLabel>
                        <FormControl>
                          <div
                            className="flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-sm cursor-pointer uppercase transition-colors hover:bg-accent/50"
                            onClick={() => field.onChange(!field.value)}
                          >
                            <span className={cn(field.value ? "text-foreground" : "text-muted-foreground")}>
                              {field.value ? "Sí, con acceso total" : "No"}
                            </span>
                            <button
                              type="button"
                              className={cn(
                                "inline-flex h-5 w-9 items-center rounded-full border-2 border-transparent transition-colors outline-none",
                                field.value ? 'bg-zinc-900' : 'bg-zinc-200'
                              )}
                            >
                              <span className={cn(
                                "block h-4 w-4 rounded-full bg-white transition-transform shadow-sm",
                                field.value ? 'translate-x-4' : 'translate-x-0'
                              )} />
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* --- SECCIÓN DE BOTONES --- */}
                <div className="flex flex-wrap items-center gap-3 pt-6 border-t mt-6">
                  <Button
                    type="submit"
                    disabled={isSaving}
                    onClick={() => setSubmitType('save')}
                    className="uppercase px-8 bg-zinc-900 hover:bg-zinc-800 text-white shadow-sm"
                  >
                    {isSaving && submitType === 'save' ? "Guardando..." : <><Save className="w-4 h-4 mr-2" /> {isEditMode ? "Actualizar" : "Guardar"}</>}
                  </Button>

                  <Button
                    type="submit"
                    variant="outline"
                    disabled={isSaving}
                    onClick={() => setSubmitType('create_another')}
                    className="uppercase px-6 border-zinc-300 hover:bg-zinc-50"
                  >
                    {isSaving && submitType === 'create_another' ? "Guardando..." : <><PlusCircle className="w-4 h-4 mr-2" /> Guardar y crear otro</>}
                  </Button>

                  <Button
                    type="submit"
                    variant="outline"
                    disabled={isSaving}
                    onClick={() => setSubmitType('continue_editing')}
                    className="uppercase px-6 border-zinc-300 hover:bg-zinc-50"
                  >
                    {isSaving && submitType === 'continue_editing' ? "Guardando..." : <><RotateCcw className="w-4 h-4 mr-2" /> Guardar y seguir editando</>}
                  </Button>

                  <Button
                    variant="ghost"
                    type="button"
                    disabled={isSaving}
                    onClick={() => navigate("/users-cat/")}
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