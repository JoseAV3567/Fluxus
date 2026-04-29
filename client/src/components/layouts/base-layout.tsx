"use client"

import * as React from "react"
import { useSelector } from "react-redux"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { ThemeCustomizer, ThemeCustomizerTrigger } from "@/components/theme-customizer"
import { UpgradeToProButton } from "@/components/upgrade-to-pro-button"
import { useSidebarConfig } from "@/hooks/use-sidebar-config"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

// 💡 Importamos tu sistema de alertas
import { showErrorAlert } from "@/components/ui/alerts"

// Importamos el modal
import { ChangePasswordModal } from "@/components/modals/change-password" // Ajusta la ruta a tu proyecto

interface BaseLayoutProps {
  children: React.ReactNode
  title?: string
  description?: string
}

export function BaseLayout({ children, title, description }: BaseLayoutProps) {
  const [themeCustomizerOpen, setThemeCustomizerOpen] = React.useState(false)
  const { config } = useSidebarConfig()

  // Extraemos la información de expiración de Redux
  const passwordExpiration = useSelector((state: any) => state.auth.passwordExpiration)

  // Determinamos si debemos mostrar la advertencia
  const showExpirationWarning = passwordExpiration && !passwordExpiration.is_expired && passwordExpiration.days <= 2

  // 💡 Estado para controlar que la alerta solo se muestre una vez y no sea molesta al navegar
  const [hasShownWarning, setHasShownWarning] = React.useState(false)

  // 💡 Lanzamos la alerta programática si aplica
  React.useEffect(() => {
    if (showExpirationWarning && !hasShownWarning) {
      showErrorAlert(
        "Aviso de Seguridad",
        `Tu contraseña expira en ${passwordExpiration.days} ${passwordExpiration.days === 1 ? 'día' : 'días'} y ${passwordExpiration.hours} horas. Te recomendamos cambiarla desde tu perfil para evitar perder acceso.`
      )
      setHasShownWarning(true) // Marcamos para que no vuelva a salir hasta recargar la app
    }
  }, [showExpirationWarning, hasShownWarning, passwordExpiration])

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "16rem",
          "--sidebar-width-icon": "3rem",
          "--header-height": "calc(var(--spacing) * 14)",
        } as React.CSSProperties
      }
      className={config.collapsible === "none" ? "sidebar-none-mode" : ""}
    >
      {config.side === "left" ? (
        <>
          <AppSidebar
            variant={config.variant}
            collapsible={config.collapsible}
            side={config.side}
          />
          <SidebarInset>
            <SiteHeader />

            {/* 💡 EL HTML DEL BANNER FUE ELIMINADO */}

            <div className="flex flex-1 flex-col">
              <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                  {title && (
                    <div className="px-4 lg:px-6">
                      <div className="flex flex-col gap-2">
                        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                        {description && (
                          <p className="text-muted-foreground">{description}</p>
                        )}
                      </div>
                    </div>
                  )}
                  {children}
                </div>
              </div>
            </div>
            {/* <SiteFooter /> */}
          </SidebarInset>
        </>
      ) : (
        <>
          <SidebarInset>
            <SiteHeader />

            {/* 💡 EL HTML DEL BANNER FUE ELIMINADO */}

            <div className="flex flex-1 flex-col">
              <div className="@container/main flex flex-1 flex-col gap-2">
                <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                  {title && (
                    <div className="px-4 lg:px-6">
                      <div className="flex flex-col gap-2">
                        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                        {description && (
                          <p className="text-muted-foreground">{description}</p>
                        )}
                      </div>
                    </div>
                  )}
                  {children}
                </div>
              </div>
            </div>
            <SiteFooter />
          </SidebarInset>
          <AppSidebar
            variant={config.variant}
            collapsible={config.collapsible}
            side={config.side}
          />
        </>
      )}

      {/* El modal siempre escucha a Redux independientemente del Layout */}
      <ChangePasswordModal />

      {/* Theme Customizer */}
      <ThemeCustomizerTrigger onClick={() => setThemeCustomizerOpen(true)} />
      <ThemeCustomizer
        open={themeCustomizerOpen}
        onOpenChange={setThemeCustomizerOpen}
      />
      <UpgradeToProButton />
    </SidebarProvider>
  )
}