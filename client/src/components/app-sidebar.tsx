"use client"

import * as React from "react"
// Importamos los nuevos íconos de Lucide
import { ShieldCheck, UserCog, Activity, FlaskConical, Users, KeyRound, Contact, Briefcase, ToggleLeft, Home, TestTubes, PackageCheck, ClipboardList, Settings2, Puzzle, MonitorDot } from "lucide-react"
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
      label: "Administración",
      items: [
        {
          title: "Principal",
          url: "/home",
          icon: Home,
        },
        {
          title: "Usuarios y Accesos",
          url: "#",
          icon: ShieldCheck,
          allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'], // Movido aquí para proteger esta sección
          items: [
            { title: "Usuarios", url: "/users-cat", icon: Users, allowedPermissions: ['LECTURA'] },
            { title: "Roles", url: "/roles-cat", icon: UserCog, allowedPermissions: ['LECTURA'] },
            { title: "Permisos", url: "/permissions-cat", icon: KeyRound, allowedPermissions: ['LECTURA'] },
          ],
        },
        {
          title: "Personal",
          url: "#",
          icon: Briefcase,
          allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'], // Movido aquí para proteger esta sección
          items: [
            { title: "Directorio", url: "/employee-cat", icon: Contact, allowedPermissions: ['LECTURA'] },
            { title: "Puestos", url: "/position-cat", icon: Briefcase, allowedPermissions: ['LECTURA'] },
            { title: "Departamentos", url: "/department-cat", icon: Briefcase, allowedPermissions: ['LECTURA'] },
          ],
        },
        {
          title: "Configuración General",
          url: "#",
          icon: Settings2,
          allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'], // Movido aquí para proteger esta sección
          items: [
            { title: "Estatus", url: "/status-cat", icon: ToggleLeft, allowedPermissions: ['LECTURA'] },
          ],
        },
        {
          title: "Logs del Sistema",
          url: "#",
          icon: Activity,
          allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'], // Movido aquí para proteger esta sección
          items: [
            { title: "Audit trail", url: "/audit-trail", icon: Activity, allowedPermissions: ['LECTURA'] },
          ],
        },
        {
          title: "Herramientas",
          url: "#",
          icon: Puzzle,
          items: [
            { title: "Monitor de site", url: "/site-monitor", icon: MonitorDot },
          ],
        },
      ],
    },
    {
      label: "Laboratorio",
      items: [
        {
          title: "Recepción de muestras",
          url: "#",
          icon: FlaskConical, // Matraz cónico, ideal para laboratorio
          allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'],
          items: [
            { title: "Usuarios", url: "/users-cat", icon: Users, allowedPermissions: ['LECTURA'] },
            { title: "Roles", url: "/roles-cat", icon: UserCog, allowedPermissions: ['LECTURA'] },
            { title: "Permisos", url: "/permissions-cat", icon: KeyRound, allowedPermissions: ['LECTURA'] },
          ],
        },
      ],
    },
    // {
    //   label: "Recepción de muestras",
    //   items: [

    //     {
    //       title: "Recepción de muestras",
    //       url: "#",
    //       icon: ShieldCheck,
    //       allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'], // Movido aquí para proteger esta sección
    //       items: [
    //         { title: "Usuarios", url: "/users-cat", icon: Users, allowedPermissions: ['LECTURA'] },
    //         { title: "Roles", url: "/roles-cat", icon: UserCog, allowedPermissions: ['LECTURA'] },
    //         { title: "Permisos", url: "/permissions-cat", icon: KeyRound, allowedPermissions: ['LECTURA'] },
    //       ],
    //     },

    //   ],
    // },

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
              <Link to="/home">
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

      <SidebarContent className="gap-0 space-y-0">
        {filteredNavGroups.map((group) => (
          group.items.length > 0 && (
            <div key={group.label} className="pb-1">
              <NavMain label={group.label} items={group.items} />
            </div>
          )
        ))}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}