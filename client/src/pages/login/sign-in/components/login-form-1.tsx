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

import { useLoginMutation } from '@/services/auth.services';
import { useDispatch } from "react-redux"
import { setCredentials } from "@/app/states/auth"
import { useNavigate, Link } from "react-router-dom" // Añadimos Link para navegación interna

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
      const errorMessage = error?.data?.error || "Error de conexión. Por favor, intenta más tarde.";
      form.setError("root", {
        type: "manual",
        message: errorMessage,
      })
    }
  }

  const preventContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0 bg-white dark:bg-zinc-950 border dark:border-zinc-800 shadow-sm">
        <CardContent className="grid p-0 md:grid-cols-2">

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 md:p-8">
              <div className="flex flex-col gap-6">

                <div className="flex justify-center mb-2">
                  <Link to="/" className="flex items-center gap-2 font-medium">
                    <div className="flex size-8 items-center justify-center rounded-md overflow-hidden bg-transparent">
                      <img
                        src={fluxusLogoF}
                        alt="Icono Fluxus"
                        className="h-full w-full object-cover dark:invert select-none"
                        draggable="false"
                        onContextMenu={preventContextMenu}
                      />
                    </div>
                    <span className="text-xl text-zinc-900 dark:text-zinc-100">Fluxus</span>
                  </Link>
                </div>

                <div className="flex flex-col items-center text-center">
                  <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Bienvenido de vuelta</h1>
                  <p className="text-muted-foreground text-balance">
                    Inicia sesión con tu cuenta de Fluxus
                  </p>
                </div>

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
                          <Link
                            to="/forgot-password"
                            className="ml-auto text-sm underline-offset-2 hover:underline text-zinc-600 dark:text-zinc-400 hover:text-primary dark:hover:text-zinc-200"
                          >
                            ¿Olvidaste tu contraseña?
                          </Link>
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

                {/* --- RENDERIZADO DEL ERROR Y OPCIÓN DE DESBLOQUEO --- */}
                {form.formState.errors.root && (
                  <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3 rounded-md flex flex-col gap-2">
                    <p className="text-sm font-medium text-destructive text-center">
                      {form.formState.errors.root.message}
                    </p>
                    {/* 💡 Si el error menciona que está bloqueada o suspendida, resaltamos el link */}
                   
                  </div>
                )}

                <Button type="submit" className="w-full cursor-pointer" disabled={isLoading}>
                  {isLoading ? "Iniciando sesión..." : "Login"}
                </Button>

                {/* 💡 Link adicional de ayuda al final del formulario */}
                <div className="text-center text-sm">
                  <span className="text-muted-foreground">¿Cuenta suspendida? </span>
                  <Link to="/unlock-account" className="underline underline-offset-4 font-medium hover:text-primary">
                    Desbloquear cuenta
                  </Link>
                </div>

              </div>
            </form>
          </Form>

          <div className="bg-zinc-100 dark:bg-zinc-900 relative hidden md:block border-l dark:border-zinc-800">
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

      <div className="text-muted-foreground dark:text-zinc-500 text-center text-xs text-balance">
        Al continuar, aceptas nuestros <a href="#" className="underline underline-offset-4">Términos de Servicio</a>{" "}
        y <a href="#" className="underline underline-offset-4">Política de Privacidad</a>.
      </div>
    </div>
  )
}