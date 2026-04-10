"use client"

import { useState, useEffect } from "react"
import { useSelector, useDispatch } from "react-redux"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ShieldCheck, LockKeyhole, Loader2, AlertCircle } from "lucide-react"

// Imports de UI (Ajusta las rutas según tu proyecto)
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { FormInput } from "@/components/ui/input"

// Imports del API Slice y Redux
import { useChangePasswordMutation } from "@/services/users.services"
import { setMustChangePassword } from "@/app/states/auth"

// 1. Esquema de validación con Zod
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "La contraseña actual es obligatoria"),
  newPassword: z.string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .regex(/[A-Z]/, "Debe contener al menos una letra mayúscula (A-Z)")
    .regex(/[a-z]/, "Debe contener al menos una letra minúscula (a-z)")
    .regex(/[0-9]/, "Debe contener al menos un dígito (0-9)")
    .regex(/[^A-Za-z0-9]/, "Debe contener al menos un carácter especial (Ej: !, @, #, $, %)"),
  confirmPassword: z.string().min(1, "Debes confirmar la nueva contraseña")
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Las nuevas contraseñas no coinciden",
  path: ["confirmPassword"],
})

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>

export function ChangePasswordModal() {
  const dispatch = useDispatch()
  const authUser = useSelector((state: any) => state.auth.user)
  const [changePassword, { isLoading }] = useChangePasswordMutation()

  const [apiError, setApiError] = useState("")

  const isOpen = !!authUser?.must_change_password

  const form = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  useEffect(() => {
    if (!isOpen) {
      form.reset()
      setApiError("")
    }
  }, [isOpen, form])

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setApiError("")

    try {
      if (!authUser?.id) {
        setApiError("Error de sesión: No se encontró el identificador del usuario.")
        return
      }

      // 2. Enviamos los datos al backend y capturamos la respuesta
      const response = await changePassword({
        id: authUser.id,
        data: {
          current_password: values.currentPassword,
          new_password: values.newPassword,
          confirm_password: values.confirmPassword,
        }
      }).unwrap()

      // 3. Actualizamos Redux leyendo directamente lo que nos mandó Django en el JSON
      // (Si en tu backend le cambiaste el nombre a la llave, asegúrate de cambiarlo aquí también)
      if (response && response.must_change_password !== undefined) {
        dispatch(setMustChangePassword(response.must_change_password))
      } else {
        // Fallback por si la API no devuelve la bandera pero fue exitoso
        dispatch(setMustChangePassword(false))
      }

    } catch (error: any) {
      // 4. Manejo de errores dinámico basado en las validaciones del Serializer
      const errorMsg =
        error?.data?.current_password?.[0] ||
        error?.data?.non_field_errors?.[0] ||
        error?.data?.error ||
        "La contraseña actual es incorrecta o hubo un problema de conexión."

      setApiError(errorMsg)
    }
  }

  return (
    <Dialog open={!isOpen} onOpenChange={() => { }}>
      {!isOpen && (
        <div
          className="fixed inset-0 z-[49] backdrop-blur-sm pointer-events-none transition-all duration-200"
          aria-hidden="true"
        />
      )}

      <DialogContent className="sm:max-w-[450px] p-6 gap-0 [&>button]:hidden">
        <DialogHeader className="mb-4 text-left">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-blue-600" /> Actualización de Seguridad
          </DialogTitle>
          <DialogDescription className="text-sm mt-1.5 text-muted-foreground">
            Hola <span className="font-medium text-foreground capitalize">{authUser?.username}</span>, por políticas de seguridad es necesario que establezcas una nueva contraseña antes de continuar.
          </DialogDescription>
        </DialogHeader>

        <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl flex items-start gap-3 mb-6 shadow-sm">
          <LockKeyhole className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
          <div className="text-sm text-blue-900 leading-tight">
            Tu nueva contraseña debe ser confidencial. Te recomendamos no usarla en otros sitios web y asegurarte de que sea fácil de recordar para ti.
          </div>
        </div>

        {apiError && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-lg flex gap-2 text-red-800 mb-4 animate-in fade-in zoom-in-95 duration-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
            <p className="text-xs font-medium text-red-700">{apiError}</p>
          </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <FormInput
              control={form.control}
              name="currentPassword"
              label="Contraseña Actual"
              type="password"
              placeholder="Ingresa tu contraseña actual"
              required
            />

            <FormInput
              control={form.control}
              name="newPassword"
              label="Nueva Contraseña"
              type="password"
              placeholder="Mínimo 8 caracteres"
              required
            />

            <FormInput
              control={form.control}
              name="confirmPassword"
              label="Confirmar Nueva Contraseña"
              type="password"
              placeholder="Vuelve a escribir la nueva contraseña"
              required
            />

            <DialogFooter className="flex flex-row justify-end pt-4 mt-2 border-t border-transparent">
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-all"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin mr-2 h-4 w-4" />
                    Actualizando credenciales...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Guardar y Continuar
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}