"use client"

import * as React from "react"
import { Wrench } from "lucide-react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"

// Importamos tu imagen de Fluxus
import fluxusLogo from "@/assets/fluxus_logo_f.png"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

// 1. Añadimos 'allowedRoles' donde queramos restringir el acceso
const data = {
  navGroups: [
    {
      label: "Complementos",
      // Sin 'allowedRoles' = visible para cualquier usuario logueado
      items: [
        {
          title: "Herramientas",
          url: "#",
          icon: Wrench,
          items: [
            {
              title: "Monitor de site",
              url: "/site-monitor",
            },
          ],
        },
      ],
    },
    {
      label: "Administración",
      allowedRoles: ['ADMIN', 'SUPER_ADMIN'], // <-- Protegemos el grupo completo
      items: [
        {
          title: "Catalogos",
          url: "#",
          icon: Wrench,
          items: [
            {
              title: "Usuarios",
              url: "/users-cat",
              // También podrías poner allowedRoles aquí adentro si quisieras ser más específico
            },
            {
              title: "Catalogos-Ejemplo",
              url: "/cat-status",
            },
          ],
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  // 1. Traemos el usuario de Redux
  const authUser = useSelector((state: any) => state.auth.user)
  // Aseguramos que los roles existan, si no, es un arreglo vacío
  const userRoles = authUser?.roles || [];

  // 2. Definimos la URL base de tu backend de Django
  const backendUrl = "http://127.0.0.1:8000";

  // 3. Mapeamos los datos del usuario
  const userData = {
    name: authUser?.username || "Usuario",
    email: authUser?.email || "Sin correo",
    avatar: authUser?.avatar?.url ? `${backendUrl}${authUser.avatar.url}` : "",
  }

  // --- LÓGICA DE FILTRADO POR ROLES ---
  // Función para validar si tiene el permiso
  const checkPermission = (allowedRoles?: string[]) => {
    if (!allowedRoles || allowedRoles.length === 0) return true;
    return Array.isArray(userRoles)
      ? userRoles.some((role: string) => allowedRoles.includes(role))
      : allowedRoles.includes(userRoles);
  };

  // Filtramos los grupos, items y sub-items dinámicamente
  const filteredNavGroups = data.navGroups
    .filter((group) => checkPermission(group.allowedRoles as string[])) // Filtra grupos principales
    .map((group) => ({
      ...group,
      items: group.items
        .filter((item) => checkPermission(item.allowedRoles as string[])) // Filtra items (ej. Catalogos)
        .map((item) => ({
          ...item,
          items: item.items?.filter((subItem) => checkPermission(subItem.allowedRoles as string[])), // Filtra sub-items (ej. Usuarios)
        })),
    }));

  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/site-monitor">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg overflow-hidden bg-transparent">
                  <img
                    src={fluxusLogo}
                    alt="Logo Fluxus"
                    className="h-full w-full object-cover dark:invert"
                  />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Fluxus</span>
                  <span className="truncate text-xs">Administración</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Iteramos sobre los grupos ya filtrados */}
        {filteredNavGroups.map((group) => (
          // Solo renderiza el NavMain si el grupo tiene items adentro después del filtro
          group.items.length > 0 && (
            <NavMain key={group.label} label={group.label} items={group.items} />
          )
        ))}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}