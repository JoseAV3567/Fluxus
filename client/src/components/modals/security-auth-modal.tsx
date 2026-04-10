"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { FormInput } from "@/components/ui/input"
import { Form } from "@/components/ui/form"
import { ShieldAlert, X, User, Lock, Check } from "lucide-react"

// -*- REDUX -*-
import { useSelector } from "react-redux"
import { selectCurrentUser, selectCurrentRole } from "@/app/states/auth" // <-- AJUSTA ESTA RUTA

// -*- ENDPOINTS Y SERVICIOS -*-
import { useLoginMutation } from '@/services/auth.services'

// -*- OPCIONES PRE-DETERMINADAS -*-
const DEFAULT_AUTH_REASON_OPTIONS = [
    { value: "ACTUALIZACIÓN DE ESTATUS", label: "ACTUALIZACIÓN DE ESTATUS" },
    { value: "ALTA DE NUEVO EMPLEADO", label: "ALTA DE NUEVO EMPLEADO" },
    { value: "CORRECCIÓN DE DATOS", label: "CORRECCIÓN DE DATOS" },
    { value: "CAMBIO DE ASIGNACIÓN", label: "CAMBIO DE ASIGNACIÓN" }
];

const authSchema = z.object({
    network_user: z.string().min(1, "EL USUARIO ES REQUERIDO").max(100, "MÁXIMO 100 CARACTERES"),
    password: z.string().min(1, "LA CONTRASEÑA ES REQUERIDA"),
    reason: z.string().min(1, "EL MOTIVO ES REQUERIDO"),
    notes: z.string().max(300, "MÁXIMO 300 CARACTERES").nullish(),
})

export type AuthFormValues = z.infer<typeof authSchema>

interface SecurityAuthModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: (authData: AuthFormValues) => Promise<void>;
    isParentLoading: boolean;
    actionText: string;
    // Nueva prop opcional para recibir razones dinámicas
    reasonOptions?: { value: string; label: string }[];
}

export function SecurityAuthModal({
    isOpen,
    onClose,
    onSuccess,
    isParentLoading,
    actionText,
    reasonOptions = DEFAULT_AUTH_REASON_OPTIONS // <-- Valores por defecto si no se manda la prop
}: SecurityAuthModalProps) {
    const currentUser = useSelector(selectCurrentUser);
    const currentRoles = useSelector(selectCurrentRole);
    const [loginSignature, { isLoading: isVerifyingSignature }] = useLoginMutation();

    const activeUserName = currentUser?.username || "USUARIO";
    const activeUserRole = Array.isArray(currentRoles) && currentRoles.length > 0
        ? currentRoles[0]
        : (currentRoles || "SIN ROL");

    // Tomamos la primera opción del arreglo activo para que el formulario siempre tenga un default válido
    const defaultReasonValue = reasonOptions.length > 0 ? reasonOptions[0].value : "";

    const authForm = useForm<AuthFormValues>({
        resolver: zodResolver(authSchema),
        defaultValues: {
            network_user: activeUserName ? activeUserName.toUpperCase() : "",
            password: "",
            reason: defaultReasonValue,
            notes: ""
        }
    });

    useEffect(() => {
        if (isOpen) {
            authForm.reset({
                network_user: activeUserName ? activeUserName.toUpperCase() : "",
                password: "",
                reason: defaultReasonValue,
                notes: ""
            });
            authForm.clearErrors();
        }
    }, [isOpen, activeUserName, defaultReasonValue, authForm]);

    async function onSubmitAuth(data: AuthFormValues) {
        try {
            await loginSignature({
                username: data.network_user,
                password: data.password
            }).unwrap();

            await onSuccess(data);

        } catch (error: any) {
            const errorMessage = error?.data?.error || error?.data?.message || "Credenciales incorrectas o error de conexión.";
            authForm.setError("root", {
                type: "manual",
                message: errorMessage,
            });
        }
    }

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-[440px] rounded-2xl bg-background border border-border shadow-2xl overflow-hidden">
                <div className="p-7 relative">
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute right-5 top-5 text-muted-foreground hover:text-foreground transition-colors z-10"
                    >
                        <X className="h-5 w-5" />
                    </button>

                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <ShieldAlert className="h-6 w-6" />
                    </div>

                    <h2 className="text-[22px] font-bold text-foreground mb-2">Autorización de Seguridad</h2>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                        Para {actionText}, por favor confirme su identidad.
                    </p>

                    <div className="flex items-center gap-4 rounded-xl border border-border/60 bg-muted/30 p-4 mb-7">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-background border border-border/50 shadow-sm">
                            <User className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase mb-0.5">Usuario Autorizado</p>
                            <p className="text-sm font-bold text-foreground leading-tight uppercase">{activeUserName}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5 uppercase">
                                <Lock className="h-3 w-3" /> {activeUserRole}
                            </p>
                        </div>
                    </div>

                    <Form {...authForm}>
                        <form id="auth-security-form" onSubmit={authForm.handleSubmit(onSubmitAuth)} className="space-y-4">
                            <FormInput
                                control={authForm.control}
                                name="network_user"
                                label="Usuario"
                                className="uppercase"
                                required
                                disabled
                            />
                            <FormInput
                                control={authForm.control}
                                name="password"
                                label="CONTRASEÑA"
                                type="password"
                                required
                            />
                            <FormInput
                                control={authForm.control}
                                name="reason"
                                label="Motivo de la acción"
                                options={reasonOptions} // <-- Aquí pasamos el arreglo activo (props o default)
                                required
                            />
                            <FormInput
                                control={authForm.control}
                                name="notes"
                                label="Notas Adicionales"
                                className="uppercase"
                                isTextarea
                            />
                            {authForm.formState.errors.root && (
                                <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 p-3 rounded-md flex flex-col gap-2 mt-4">
                                    <p className="text-sm font-medium text-destructive text-center uppercase">
                                        {authForm.formState.errors.root.message}
                                    </p>
                                </div>
                            )}
                        </form>
                    </Form>
                </div>

                <div className="border-t border-border/50 bg-muted/20 p-5 flex gap-3">
                    <Button type="button" variant="ghost" onClick={onClose} className="flex-1 uppercase">
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form="auth-security-form"
                        disabled={isVerifyingSignature || isParentLoading}
                        className="flex-[1.5] uppercase"
                    >
                        {isVerifyingSignature ? (
                            <span className="animate-pulse">VERIFICANDO...</span>
                        ) : isParentLoading ? (
                            <span className="animate-pulse">PROCESANDO...</span>
                        ) : (
                            <>
                                <Check className="h-4 w-4 mr-2" />
                                Confirmar Acción
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}