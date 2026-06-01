"use client"

import * as React from "react"
import {
    ShieldCheck,
    UserCog,
    Activity,
    FlaskConical,
    Users,
    KeyRound,
    Contact,
    Briefcase,
    ToggleLeft,
    Home,
    ClipboardList,
    Settings2,
    Puzzle,
    MonitorDot,
    Database,
    List,
    Tags,
    Pill,
    Map,
    FolderTree,
    Droplet,
    BookOpen,
    ScanSearch,
    TestTube,
    ClipboardSignature,
    PackageCheck,
} from "lucide-react"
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
                    title: "Configuración General",
                    url: "#",
                    icon: Settings2,
                    allowedRoles: ["ADMINISTRADOR", "SUPER_ADMIN"],
                    items: [
                        {
                            title: "Estatus",
                            url: "/status-cat",
                            icon: ToggleLeft,
                            allowedPermissions: ["LECTURA"],
                        },
                    ],
                },
                {
                    title: "Herramientas",
                    url: "#",
                    icon: Puzzle,
                    items: [
                        {
                            title: "Monitor de site",
                            url: "/site-monitor",
                            icon: MonitorDot,
                        },
                    ],
                },
                {
                    title: "Logs del Sistema",
                    url: "#",
                    icon: Activity,
                    allowedRoles: ["ADMINISTRADOR", "SUPER_ADMIN"],
                    items: [
                        {
                            title: "Audit trail",
                            url: "/audit-trail",
                            icon: Activity,
                            allowedPermissions: ["LECTURA"],
                        },
                    ],
                },
                {
                    title: "Personal",
                    url: "#",
                    icon: Briefcase,
                    allowedRoles: ["ADMINISTRADOR", "SUPER_ADMIN"],
                    items: [
                        {
                            title: "Departamentos",
                            url: "/department-cat",
                            icon: Briefcase,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Directorio",
                            url: "/employee-cat",
                            icon: Contact,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Puestos",
                            url: "/position-cat",
                            icon: Briefcase,
                            allowedPermissions: ["LECTURA"],
                        },
                    ],
                },
                {
                    title: "Principal",
                    url: "/home",
                    icon: Home,
                },
                {
                    title: "Usuarios y Accesos",
                    url: "#",
                    icon: ShieldCheck,
                    allowedRoles: ["ADMINISTRADOR", "SUPER_ADMIN"],
                    items: [
                        {
                            title: "Permisos",
                            url: "/permissions-cat",
                            icon: KeyRound,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Roles",
                            url: "/roles-cat",
                            icon: UserCog,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Usuarios",
                            url: "/users-cat",
                            icon: Users,
                            allowedPermissions: ["LECTURA"],
                        },
                    ],
                },
            ],
        },
        {
            label: "Laboratorio",
            items: [
                {
                    title: "Catálogos Generales",
                    url: "#",
                    icon: Database,
                    allowedRoles: ["ADMINISTRADOR", "SUPER_ADMIN"],
                    items: [
                        {
                            title: "Áreas",
                            url: "/catalogs/areas-cat",
                            icon: Map,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Categorías",
                            url: "/catalogs/categories-cat",
                            icon: FolderTree,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Formas Farmacéuticas",
                            url: "/catalogs/pharmaceutical-forms-cat",
                            icon: Pill,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Métodos de Referencia",
                            url: "/catalogs/reference-methods-cat",
                            icon: BookOpen,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Nombres Comerciales",
                            url: "/catalogs/commercial-names-cat",
                            icon: Tags,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Nombres Genéricos",
                            url: "/catalogs/generic-names-cat",
                            icon: List,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Tipos de Muestra",
                            url: "/catalogs/samples-type-cat",
                            icon: Droplet,
                            allowedPermissions: ["LECTURA"],
                        },
                    ],
                },
                {
                    title: "Pruebas y Análisis",
                    url: "#",
                    icon: TestTube,
                    allowedRoles: ["ADMINISTRADOR", "SUPER_ADMIN", "ANALISTA"],
                    items: [
                        {
                            title: "Asignación de Pruebas",
                            url: "/test-assignments",
                            icon: ClipboardSignature,
                            allowedPermissions: ["LECTURA"],
                        },
                    ],
                },
                {
                    title: "Recepción de Muestras",
                    url: "#",
                    icon: FlaskConical,
                    allowedRoles: ["ADMINISTRADOR", "SUPER_ADMIN", "RECEPCIONISTA"],
                    items: [
                        {
                            title: "Bitácora de Recepción",
                            url: "/reception-samples/add",
                            icon: ClipboardList,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Clientes",
                            url: "/clients-cat",
                            icon: Users,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Paquetes de Clientes",
                            url: "/client-packages",
                            icon: PackageCheck,
                            allowedPermissions: ["LECTURA"],
                        },
                        {
                            title: "Detalles de Muestras",
                            url: "/sample-details",
                            icon: ScanSearch,
                            allowedPermissions: ["LECTURA"],
                        },
                    ],
                },
            ],
        },
    ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const authUser = useSelector((state: any) => state.auth.user)

    const userRoles = React.useMemo(() => {
        if (Array.isArray(authUser?.roles)) return authUser.roles
        if (authUser?.roles) return [authUser.roles]
        return []
    }, [authUser?.roles])

    const userPermissions = React.useMemo(() => {
        if (Array.isArray(authUser?.permissions)) return authUser.permissions
        if (authUser?.permissions) return [authUser.permissions]
        return []
    }, [authUser?.permissions])

    const backendUrl = "http://127.0.0.1:8000"

    const userData = {
        name: authUser?.username || "Usuario",
        email: authUser?.email || "Sin correo",
        avatar: authUser?.avatar?.url ? `${backendUrl}${authUser.avatar.url}` : "",
    }

    const checkAccess = (
        allowedRoles?: string[],
        allowedPermissions?: string[]
    ) => {
        if (allowedRoles && allowedRoles.length > 0) {
            const hasRole = userRoles.some((role: string) =>
                allowedRoles.includes(role)
            )

            if (!hasRole) return false
        }

        if (allowedPermissions && allowedPermissions.length > 0) {
            const hasPermission = userPermissions.some((perm: string) =>
                allowedPermissions.includes(perm)
            )

            if (!hasPermission) return false
        }

        return true
    }

    const filteredNavGroups = data.navGroups
        .map((group) => ({
            ...group,
            items: group.items
                .filter((item) =>
                    checkAccess(item.allowedRoles, item.allowedPermissions)
                )
                .map((item) => ({
                    ...item,
                    items: item.items?.filter((subItem) =>
                        checkAccess(subItem.allowedRoles, subItem.allowedPermissions)
                    ),
                }))
                .filter((item) => item.url !== "#" || Boolean(item.items?.length)),
        }))
        .filter((group) => group.items.length > 0)

    return (
        <Sidebar {...props}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link to="/home">
                                <div className="flex aspect-square size-8 items-center justify-center overflow-hidden rounded-lg bg-transparent">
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
                    <div key={group.label} className="pb-1">
                        <NavMain label={group.label} items={group.items} />
                    </div>
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavUser user={userData} />
            </SidebarFooter>
        </Sidebar>
    )
}