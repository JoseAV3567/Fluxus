"use client"

import * as React from "react"
import { Wrench } from "lucide-react"
import { Link } from "react-router-dom"
import { useSelector } from "react-redux"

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

// 1. Añadimos 'allowedPermissions' para que haga match con tus rutas
const data = {
  navGroups: [
    {
      label: "Complementos",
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
      // Protegemos el grupo completo por rol (igual que en tus rutas)
      allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'],
      items: [
        {
          title: "Catalogos",
          url: "#",
          icon: Wrench,
          items: [
            {
              title: "Usuarios",
              url: "/users-cat",
              // Protegemos el ítem específico por permiso (igual que en tus rutas)
              allowedPermissions: ['LECTURA'],
            },
            {
              title: "Catalogos-Ejemplo",
              url: "/cat-status",
              allowedPermissions: ['LECTURA'],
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

  // Aseguramos que los roles y PERMISOS existan
  const userRoles = authUser?.roles || [];
  const userPermissions = authUser?.permissions || []; // <-- AGREGADO: Traer permisos

  const backendUrl = "http://127.0.0.1:8000";

  const userData = {
    name: authUser?.username || "Usuario",
    email: authUser?.email || "Sin correo",
    avatar: authUser?.avatar?.url ? `${backendUrl}${authUser.avatar.url}` : "",
  }

  // --- LÓGICA DE FILTRADO POR ROLES Y PERMISOS ---
  const checkAccess = (allowedRoles?: string[], allowedPermissions?: string[]) => {
    // 1. Verificación de Roles
    if (allowedRoles && allowedRoles.length > 0) {
      const hasRole = Array.isArray(userRoles)
        ? userRoles.some((role: string) => allowedRoles.includes(role))
        : allowedRoles.includes(userRoles);

      if (!hasRole) return false; // Si requiere rol y no lo tiene, oculta
    }

    // 2. Verificación de Permisos
    if (allowedPermissions && allowedPermissions.length > 0) {
      const hasPermission = Array.isArray(userPermissions)
        ? userPermissions.some((perm: string) => allowedPermissions.includes(perm))
        : allowedPermissions.includes(userPermissions);

      if (!hasPermission) return false; // Si requiere permiso y no lo tiene, oculta
    }

    // Si pasa ambas validaciones (o si no requería ninguna), se muestra
    return true;
  };

  // Filtramos los grupos, items y sub-items dinámicamente pasando roles y permisos
  const filteredNavGroups = data.navGroups
    .filter((group) => checkAccess(group.allowedRoles, group.allowedPermissions))
    .map((group) => ({
      ...group,
      items: group.items
        .filter((item) => checkAccess(item.allowedRoles, item.allowedPermissions))
        .map((item) => ({
          ...item,
          items: item.items?.filter((subItem) => checkAccess(subItem.allowedRoles, subItem.allowedPermissions)),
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
        {filteredNavGroups.map((group) => (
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