"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"

// Importaciones de lógica: Redux, Router y RTK Query
import { useLoginMutation } from '@/services/auth.services';
import { useDispatch } from "react-redux"
import { setCredentials } from "@/app/states/auth"
import { useNavigate } from "react-router-dom"

// Importamos tu imagen de Fluxus
import fluxusLogo from "@/assets/fluxus_logo.jpg"
import fluxusLogoF from "@/assets/fluxus_logo_f.png"


const loginFormSchema = z.object({
  username: z.string().min(1, "El usuario es requerido"),
  password: z.string().min(1, "La contraseña es requerida"),
})

type LoginFormValues = z.infer<typeof loginFormSchema>

export function LoginForm1({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [login, { isLoading }] = useLoginMutation()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  })

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const response = await login(data).unwrap()
      dispatch(
        setCredentials({
          user: response.user,
          token: {
            access: response.token.access,
            refresh: response.token.refresh,
          },
        })
      )

      navigate("/site-monitor")

    } catch (error: any) {
      const errorMessage = error?.data?.error || "Usuario o contraseña incorrectos"

      form.setError("root", {
        type: "manual",
        message: errorMessage,
      })
    }
  }

  // Función auxiliar para prevenir el clic derecho
  const preventContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {/* Añadimos bg y border específicos para dark mode en la Card */}
      <Card className="overflow-hidden p-0 bg-white dark:bg-zinc-950 border dark:border-zinc-800 shadow-sm">
        <CardContent className="grid p-0 md:grid-cols-2">

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 md:p-8">
              <div className="flex flex-col gap-6">

                {/* Cabecera */}
                <div className="flex justify-center mb-2">
                  <a href="/" className="flex items-center gap-2 font-medium">
                    <div className="flex size-8 items-center justify-center rounded-md overflow-hidden bg-transparent">
                      {/* RESTRICCIONES APLICADAS AL ICONO PEQUEÑO:
                        1. draggable="false": Evita arrastrar.
                        2. select-none (Tailwind): Evita selección CSS.
                        3. onContextMenu: Evita clic derecho (guardar).
                      */}
                      <img
                        src={fluxusLogoF}
                        alt="Icono Fluxus"
                        className="h-full w-full object-cover dark:invert select-none"
                        draggable="false"
                        onContextMenu={preventContextMenu}
                      />
                    </div>
                    {/* Forzamos el color del texto para el tema oscuro */}
                    <span className="text-xl text-zinc-900 dark:text-zinc-100">Fluxus</span>
                  </a>
                </div>

                <div className="flex flex-col items-center text-center">
                  {/* Forzamos el color del título */}
                  <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Bienvenido de vuelta</h1>
                  <p className="text-muted-foreground text-balance">
                    Inicia sesión con tu cuenta de Fluxus
                  </p>
                </div>

                {/* Campos del formulario */}
                <div className="grid gap-3">
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-zinc-900 dark:text-zinc-200">Usuario</FormLabel>
                        <FormControl>
                          <Input
                            type="text"
                            placeholder="Tu usuario"
                            className="bg-transparent dark:border-zinc-700 dark:text-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-3">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center">
                          <FormLabel className="text-zinc-900 dark:text-zinc-200">Contraseña</FormLabel>
                          <a
                            href="/auth/forgot-password"
                            className="ml-auto text-sm underline-offset-2 hover:underline text-zinc-600 dark:text-zinc-400 hover:text-primary dark:hover:text-zinc-200"
                          >
                            ¿Olvidaste tu contraseña?
                          </a>
                        </div>
                        <FormControl>
                          <Input
                            type="password"
                            className="bg-transparent dark:border-zinc-700 dark:text-white"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Mensaje de error general */}
                {form.formState.errors.root && (
                  <p className="text-sm font-medium text-destructive text-center">
                    {form.formState.errors.root.message}
                  </p>
                )}

                {/* Botón de Submit */}
                <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>
                  {isLoading ? "Iniciando sesión..." : "Login"}
                </Button>

              </div>
            </form>
          </Form>

          {/* Imagen lateral */}
          {/* El contenedor ahora es sutilmente más oscuro en dark mode */}
          <div className="bg-zinc-100 dark:bg-zinc-900 relative hidden md:block border-l dark:border-zinc-800">
            {/* RESTRICCIONES APLICADAS A LA IMAGEN LATERAL:
              1. draggable="false": Evita arrastrar.
              2. select-none (Tailwind): Evita selección CSS.
              3. onContextMenu: Evita clic derecho (guardar).
              4. pointer-events-none: (Opcional pero recomendado aquí) Hace que la imagen 
                 no responda a clics, por lo que el usuario no puede interactuar con ella en absoluto.
            */}
            <img
              src={fluxusLogo}
              alt="Logo Fluxus Lateral"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.95] dark:invert select-none pointer-events-none"
              draggable="false"
              onContextMenu={preventContextMenu}
            />
          </div>

        </CardContent>
      </Card>

      {/* Footer */}
      <div className="text-muted-foreground dark:text-zinc-500 *:[a]:hover:text-primary dark:*:[a]:hover:text-zinc-300 text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
        Al continuar, aceptas nuestros <a href="#">Términos de Servicio</a>{" "}
        y <a href="#">Política de Privacidad</a>.
      </div>
    </div>
  )
}