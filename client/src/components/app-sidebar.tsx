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
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  // 1. Traemos el usuario de Redux
  const authUser = useSelector((state: any) => state.auth.user)

  // 2. Definimos la URL base de tu backend de Django
  const backendUrl = "http://192.61.128.86:8000"

  // (Opcional) Puedes ver esto en la consola (F12) para asegurarte de que la ruta esté bien
  console.log("Ruta de Avatar final:", authUser?.avatar?.url ? `${backendUrl}${authUser.avatar.url}` : "Sin imagen");

  // 3. Mapeamos los datos uniendo el backendUrl con el path de la imagen
  const userData = {
    name: authUser?.username || "Usuario",
    email: authUser?.email || "Sin correo",
    avatar: authUser?.avatar?.url ? `${backendUrl}${authUser.avatar.url}` : "",
  }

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
        {data.navGroups.map((group) => (
          <NavMain key={group.label} label={group.label} items={group.items} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={userData} />
      </SidebarFooter>
    </Sidebar>
  )
}