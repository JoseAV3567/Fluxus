"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useParams } from "react-router-dom"

import { usePasswordResetConfirmMutation } from "@/services/auth.services"
import fluxusLogo from "@/assets/fluxus_logo.jpg"
import fluxusLogoF from "@/assets/fluxus_logo_f.png"

export function ResetPasswordConfirmForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { token } = useParams()

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [validationError, setValidationError] = useState("")
  const [isSuccess, setIsSuccess] = useState(false)

  const [confirmReset, { isLoading, isError }] = usePasswordResetConfirmMutation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    if (!token) {
      setValidationError("El enlace es inválido. Por favor, solicita un nuevo correo de recuperación.")
      return
    }

    if (password.length < 8) {
      setValidationError("La contraseña debe tener al menos 8 caracteres.")
      return
    }

    if (password !== confirmPassword) {
      setValidationError("Las contraseñas no coinciden.")
      return
    }

    try {
      await confirmReset({ token: token, password }).unwrap()
      setIsSuccess(true)
    } catch (err) {
      console.error("Error al restablecer contraseña: ", err)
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
                <h1 className="text-2xl font-bold">Crear nueva contraseña</h1>
                <p className="text-muted-foreground text-balance mt-1 text-sm">
                  Ingresa tu nueva contraseña para acceder a tu cuenta.
                </p>
              </div>

              {isSuccess ? (
                <div className="bg-green-100 text-green-800 p-4 rounded-md text-sm text-center font-medium">
                  ¡Contraseña actualizada con éxito! Ya puedes iniciar sesión.
                  <div className="mt-4">
                    {/* --- CAMBIO A /login --- */}
                    <Button asChild className="w-full">
                      <a href="/login">Ir al Login</a>
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="password">Nueva Contraseña</Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isLoading}
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                  </div>

                  {validationError && (
                    <div className="text-red-500 text-sm text-center font-medium">
                      {validationError}
                    </div>
                  )}
                  {isError && !validationError && (
                    <div className="text-red-500 text-sm text-center font-medium">
                      El enlace de recuperación es inválido o ha expirado.
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full cursor-pointer mt-2"
                    disabled={isLoading}
                  >
                    {isLoading ? "Guardando..." : "Guardar Contraseña"}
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
    </div>
  )
}