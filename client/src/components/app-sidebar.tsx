"use client"

import * as React from "react"
// Importamos los nuevos íconos de Lucide
import { ShieldCheck, UserCog, Activity, Users, KeyRound, Contact, Briefcase, ToggleLeft, Home, Settings2, Puzzle, MonitorDot } from "lucide-react"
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
      label: "Principal",
      items: [
        {
          title: "Principal",
          url: "/home", // Cambia esto por la ruta principal de tu dashboard o home
          icon: Home,

        },
      ],
    },
    {
      label: "Administración",
      allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'],
      items: [
        {
          title: "Usuarios y Accesos",
          url: "#",
          icon: ShieldCheck, // Un escudo da más la sensación de seguridad/accesos
          items: [
            { title: "Usuarios", url: "/users-cat", icon: Users, allowedPermissions: ['LECTURA'] },
            { title: "Roles", url: "/roles-cat", icon: UserCog, allowedPermissions: ['LECTURA'] },
            { title: "Permisos", url: "/permissions-cat", icon: KeyRound, allowedPermissions: ['LECTURA'] },
          ],
        },
        {
          title: "Personal",
          url: "#",
          icon: Briefcase, // Un maletín representa mejor el área de RRHH o empleados
          items: [
            { title: "Directorio", url: "/employee-cat", icon: Contact, allowedPermissions: ['LECTURA'] },
            { title: "Puestos", url: "/position-cat", icon: Briefcase, allowedPermissions: ['LECTURA'] },
            { title: "Departamentos", url: "/department-cat", icon: Briefcase, allowedPermissions: ['LECTURA'] },

          ],
        },
        {
          title: "Configuración General",
          url: "#",
          icon: Settings2, // Clásico engrane de ajustes 
          items: [
            { title: "Estatus", url: "/status-cat", icon: ToggleLeft, allowedPermissions: ['LECTURA'] },
          ],
        },
      ],
    },
    {
      label: "Auditoría y Monitoreo",
      allowedRoles: ['ADMINISTRADOR', 'SUPER_ADMIN'],
      items: [
        {
          title: "Logs del Sistema",
          url: "#",
          icon: Activity,
          items: [
            { title: "Audit trail", url: "/audit-trail", icon: Activity, allowedPermissions: ['LECTURA'] },
          ],
        },
      ],
    },
    {
      label: "Complementos",
      items: [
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

      {/* Aquí quitamos el gap de flexbox predeterminado */}
      <SidebarContent className="gap-0 space-y-0">
        {filteredNavGroups.map((group) => (
          group.items.length > 0 && (
            <div key={group.label} className="pb-1"> {/* Puedes cambiar pb-1 por pb-0 si lo quieres aún más pegado */}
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