"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { usePasswordResetMutation } from "@/services/auth.services"
import fluxusLogo from "@/assets/fluxus_logo.jpg"
import fluxusLogoF from "@/assets/fluxus_logo_f.png"

export function ForgotPasswordForm3({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [email, setEmail] = useState("")
  const [isSuccess, setIsSuccess] = useState(false)

  const [resetPassword, { isLoading, isError }] = usePasswordResetMutation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await resetPassword(email).unwrap()
      setIsSuccess(true)
    } catch (err) {
      console.error("Error al enviar el correo: ", err)
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              
              <div className="flex justify-center mb-2">
                <a href="/" className="flex items-center gap-2 font-medium">
                  <img 
                    src={fluxusLogoF} 
                    alt="Logo Fluxus" 
                    className="flex size-8 items-center justify-center rounded-md object-contain"
                  />
                  <span className="text-xl">Fluxus</span>
                </a>
              </div>

              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold">¿Olvidaste tu contraseña?</h1>
                <p className="text-muted-foreground text-balance mt-1 text-sm">
                  Ingresa tu correo electrónico para restablecer tu contraseña.
                </p>
              </div>

              {isSuccess ? (
                <div className="bg-green-100 text-green-800 p-4 rounded-md text-sm text-center font-medium">
                  Hemos enviado un enlace de recuperación a tu correo. Por favor, revisa tu bandeja de entrada, ya puedes cerrar esta pestaña para serguir con el proceso.
                </div>
              ) : (
                <>
                  <div className="grid gap-3">
                    <Label htmlFor="email">Correo electrónico</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="ejemplo@correo.com"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>

                  {isError && (
                    <div className="text-red-500 text-sm text-center font-medium">
                      Algo salió mal. Asegúrate de que el correo esté registrado.
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full cursor-pointer mt-2"
                    disabled={isLoading}
                  >
                    {isLoading ? "Enviando..." : "Enviar enlace de recuperación"}
                  </Button>
                </>
              )}

              <div className="text-center text-sm mt-2">
                ¿Recordaste tu contraseña?{" "}
                {/* --- CAMBIO A /login --- */}
                <a href="/login" className="underline underline-offset-4">
                  Volver al login
                </a>
              </div>
            </div>
          </form>

          <div className="bg-muted relative hidden md:block">
            <img
              src={fluxusLogo}
              alt="Fluxus Cover"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.95] dark:invert"
            />
          </div>
        </CardContent>
      </Card>

      <div className="text-muted-foreground *:[a]:hover:text-primary text-center text-xs text-balance *:[a]:underline *:[a]:underline-offset-4">
        Al hacer clic en continuar, aceptas nuestros <a href="#">Términos de Servicio</a>{" "}
        y <a href="#">Política de Privacidad</a>.
      </div>
    </div>
  )
}