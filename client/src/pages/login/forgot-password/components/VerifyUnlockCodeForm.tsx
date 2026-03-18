"use client"

import { useState, useRef } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import { 
  useRequestUnlockCodeMutation, 
  useVerifyUnlockCodeMutation 
} from "@/services/users.services" 

import fluxusLogo from "@/assets/fluxus_logo.jpg"
import fluxusLogoF from "@/assets/fluxus_logo_f.png"

export function VerifyUnlockCodeForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [email, setEmail] = useState("")
  
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const inputRefs = useRef<(HTMLInputElement | null)>([])
  
  const [isCodeSent, setIsCodeSent] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [validationError, setValidationError] = useState("")

  const [requestCode, { isLoading: isRequesting }] = useRequestUnlockCodeMutation()
  const [verifyUnlock, { isLoading: isVerifying }] = useVerifyUnlockCodeMutation()

  // --- LÓGICA DE NUESTRAS CASILLAS ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const value = e.target.value
    if (/[^0-9]/.test(value)) return 

    const newOtp = [...otp]
    newOtp[index] = value.substring(value.length - 1)
    setOtp(newOtp)

    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0 && inputRefs.current[index - 1]) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData("text/plain").slice(0, 6).replace(/\D/g, "")
    if (pastedData) {
      const newOtp = [...otp]
      for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i]
      }
      setOtp(newOtp)
      const nextIndex = Math.min(pastedData.length, 5)
      inputRefs.current[nextIndex]?.focus()
    }
  }
  // -----------------------------------

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    // PASO 1: Pedir el código
    if (!isCodeSent) {
      if (!email) {
        setValidationError("El correo es obligatorio.")
        return
      }
      try {
        await requestCode({ email }).unwrap()
        setIsCodeSent(true)
      } catch (err: any) {
        console.error("Error al solicitar código: ", err)
        // 💡 AQUÍ LEEMOS EL ERROR EXACTO DEL BACKEND (Django)
        const backendError = err?.data?.error || "Error al solicitar el código. Verifica tu conexión."
        setValidationError(backendError)
      }
      return
    }

    // PASO 2: Verificar el código
    const codigoCompleto = otp.join("")
    
    if (codigoCompleto.length !== 6) {
      setValidationError("Debes completar los 6 dígitos del código.")
      return
    }
    
    try {
      await verifyUnlock({ email, codigo: codigoCompleto }).unwrap()
      setIsSuccess(true)
    } catch (err: any) {
      console.error("Error al verificar el código: ", err)
      // 💡 TAMBIÉN AQUÍ ATRAPAMOS ERRORES DEL BACKEND
      const backendError = err?.data?.error || "El código es incorrecto o ha expirado."
      setValidationError(backendError)
    }
  }

  const isLoading = isRequesting || isVerifying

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
                <h1 className="text-2xl font-bold">Desbloquear cuenta</h1>
                <p className="text-muted-foreground text-balance mt-1 text-sm">
                  {!isCodeSent 
                    ? "Ingresa tu correo registrado para enviarte un código de desbloqueo."
                    : "Ingresa el código de 6 dígitos que enviamos a tu bandeja de entrada."}
                </p>
              </div>

              {isSuccess ? (
                <div className="bg-green-100 text-green-800 p-4 rounded-md text-sm text-center font-medium">
                  ¡Cuenta desbloqueada con éxito! Ya puedes iniciar sesión nuevamente.
                  <div className="mt-4">
                    <Button asChild className="w-full">
                      <a href="/login">Ir al Login</a>
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="email">Correo electrónico</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="ejemplo@correo.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoading || isCodeSent}
                        className={isCodeSent ? "bg-muted text-muted-foreground" : ""}
                      />
                    </div>

                    {isCodeSent && (
                      <div className="grid gap-2 animate-in fade-in zoom-in duration-300 flex flex-col items-center mt-2">
                        <Label className="mb-2">Código de seguridad</Label>
                        <div className="flex gap-2 justify-center" onPaste={handlePaste}>
                          {otp.map((digit, index) => (
                            <Input
                              key={index}
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              value={digit}
                              onChange={(e) => handleChange(e, index)}
                              onKeyDown={(e) => handleKeyDown(e, index)}
                              ref={(el) => (inputRefs.current[index] = el)}
                              disabled={isLoading}
                              className="w-12 h-12 text-center text-lg font-bold"
                              autoFocus={index === 0}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {validationError && (
                    <div className="text-red-500 text-sm text-center font-medium">
                      {validationError}
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full cursor-pointer mt-2"
                    disabled={isLoading}
                  >
                    {!isCodeSent 
                      ? (isRequesting ? "Enviando..." : "Enviar Código") 
                      : (isVerifying ? "Verificando..." : "Desbloquear Cuenta")}
                  </Button>
                  
                  {isCodeSent && !isSuccess && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsCodeSent(false)
                        setOtp(["", "", "", "", "", ""])
                        setValidationError("")
                      }}
                      className="text-xs text-muted-foreground underline hover:text-primary mt-1"
                      disabled={isLoading}
                    >
                      ¿Te equivocaste de correo? Cambiar dirección
                    </button>
                  )}
                </>
              )}

              <div className="text-center text-sm mt-2">
                ¿Recordaste tu contraseña o ya te desbloqueaste?{" "}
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