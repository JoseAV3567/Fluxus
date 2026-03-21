"use client"

import * as React from "react"
// Importamos los nuevos íconos de Lucide
import { Wrench, Layers, Activity, Users, Tags } from "lucide-react"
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

const data = {
  navGroups: [
    {
      label: "Complementos",
      items: [
        {
          title: "Herramientas",
          url: "#",
          icon: Wrench, // Se queda la llave para herramientas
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
      allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'],
      items: [
        {
          title: "Catálogos",
          url: "#",
          icon: Layers, // Capas para representar catálogos de datos
          items: [
            {
              title: "Usuarios",
              url: "/users-cat",
              allowedPermissions: ['LECTURA'],
            },
            {
              title: "Estatus",
              url: "/status-cat",
              allowedPermissions: ['LECTURA'],
            },
            {
              title: "Permisos",
              url: "/permissions-cat",
              allowedPermissions: ['LECTURA'],
            },
            {
              title: "Roles",
              url: "/roles-cat",
              allowedPermissions: ['LECTURA'],
            },
            {
              title: "Puestos",
              url: "/position-cat",
              allowedPermissions: ['LECTURA'],
            },
            {
              title: "Empleados",
              url: "/employee-cat",
              allowedPermissions: ['LECTURA'],
            },
          ],
        },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const authUser = useSelector((state: any) => state.auth.user)

  const userRoles = authUser?.roles || [];
  const userPermissions = authUser?.permissions || [];

  const backendUrl = "http://127.0.0.1:8000";

  const userData = {
    name: authUser?.username || "Usuario",
    email: authUser?.email || "Sin correo",
    avatar: authUser?.avatar?.url ? `${backendUrl}${authUser.avatar.url}` : "",
  }

  const checkAccess = (allowedRoles?: string[], allowedPermissions?: string[]) => {
    if (allowedRoles && allowedRoles.length > 0) {
      const hasRole = Array.isArray(userRoles)
        ? userRoles.some((role: string) => allowedRoles.includes(role))
        : allowedRoles.includes(userRoles);

      if (!hasRole) return false;
    }

    if (allowedPermissions && allowedPermissions.length > 0) {
      const hasPermission = Array.isArray(userPermissions)
        ? userPermissions.some((perm: string) => allowedPermissions.includes(perm))
        : allowedPermissions.includes(userPermissions);

      if (!hasPermission) return false;
    }

    return true;
  };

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