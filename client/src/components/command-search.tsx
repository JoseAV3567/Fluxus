"use client"

import * as React from "react"
import { useNavigate } from "react-router-dom"
import { Command as CommandPrimitive } from "cmdk"
import {
  Search,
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
  type LucideIcon,
} from "lucide-react"
import { useSelector } from "react-redux"

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

const Command = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive>
>(({ className, ...props }, ref) => (
  <CommandPrimitive
    ref={ref}
    className={cn(
      "flex h-full w-full flex-col overflow-hidden rounded-xl bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50",
      className
    )}
    {...props}
  />
))
Command.displayName = CommandPrimitive.displayName

const CommandInput = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Input>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Input
    ref={ref}
    className={cn(
      "flex h-12 w-full border-none border-b border-zinc-200 bg-transparent px-4 py-3 text-[15px] outline-none placeholder:text-zinc-500 dark:border-zinc-800 dark:placeholder:text-zinc-400",
      className
    )}
    {...props}
  />
))
CommandInput.displayName = CommandPrimitive.Input.displayName

const CommandList = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.List
    ref={ref}
    className={cn("max-h-[420px] overflow-y-auto overflow-x-hidden p-2", className)}
    {...props}
  />
))
CommandList.displayName = CommandPrimitive.List.displayName

const CommandEmpty = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Empty>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>((props, ref) => (
  <CommandPrimitive.Empty
    ref={ref}
    className="flex h-16 items-center justify-center text-sm text-zinc-500 dark:text-zinc-400"
    {...props}
  />
))
CommandEmpty.displayName = CommandPrimitive.Empty.displayName

const CommandGroup = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Group>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Group
    ref={ref}
    className={cn(
      "overflow-hidden [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-zinc-500 dark:[&_[cmdk-group-heading]]:text-zinc-400 [&:not(:first-child)]:mt-2",
      className
    )}
    {...props}
  />
))
CommandGroup.displayName = CommandPrimitive.Group.displayName

const CommandItem = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex min-h-12 cursor-pointer select-none items-center gap-3 rounded-lg px-3 py-2 text-sm text-zinc-700 outline-none transition-colors data-[disabled=true]:pointer-events-none data-[selected=true]:bg-zinc-100 data-[selected=true]:text-zinc-950 data-[disabled=true]:opacity-50 dark:text-zinc-300 dark:data-[selected=true]:bg-zinc-800 dark:data-[selected=true]:text-zinc-50",
      className
    )}
    {...props}
  />
))
CommandItem.displayName = CommandPrimitive.Item.displayName

interface SearchItem {
  title: string
  url: string
  group: string
  parent?: string
  icon?: LucideIcon
  allowedRoles?: string[]
  allowedPermissions?: string[]
  keywords?: string[]
}

interface NavItem {
  title: string
  url: string
  icon?: LucideIcon
  allowedRoles?: string[]
  allowedPermissions?: string[]
  items?: NavItem[]
}

interface NavGroup {
  label: string
  items: NavItem[]
}

interface CommandSearchProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const navGroups: NavGroup[] = [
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
            keywords: ["status", "estado", "estatus"],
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
            keywords: ["monitor", "site", "sitio", "herramientas"],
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
            keywords: ["auditoria", "logs", "audit", "trail", "sistema"],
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
            keywords: ["departamentos", "department", "personal"],
          },
          {
            title: "Directorio",
            url: "/employee-cat",
            icon: Contact,
            allowedPermissions: ["LECTURA"],
            keywords: ["directorio", "empleados", "employee", "personal"],
          },
          {
            title: "Puestos",
            url: "/position-cat",
            icon: Briefcase,
            allowedPermissions: ["LECTURA"],
            keywords: ["puestos", "position", "cargo", "personal"],
          },
        ],
      },
      {
        title: "Principal",
        url: "/home",
        icon: Home,
        keywords: ["home", "inicio", "principal"],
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
            keywords: ["permisos", "permissions", "accesos"],
          },
          {
            title: "Roles",
            url: "/roles-cat",
            icon: UserCog,
            allowedPermissions: ["LECTURA"],
            keywords: ["roles", "rol", "accesos"],
          },
          {
            title: "Usuarios",
            url: "/users-cat",
            icon: Users,
            allowedPermissions: ["LECTURA"],
            keywords: ["usuarios", "users", "accesos"],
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
            keywords: ["areas", "áreas", "catalogos", "catálogos"],
          },
          {
            title: "Categorías",
            url: "/catalogs/categories-cat",
            icon: FolderTree,
            allowedPermissions: ["LECTURA"],
            keywords: ["categorias", "categorías", "categories", "catalogos"],
          },
          {
            title: "Formas Farmacéuticas",
            url: "/catalogs/pharmaceutical-forms-cat",
            icon: Pill,
            allowedPermissions: ["LECTURA"],
            keywords: ["formas", "farmaceuticas", "farmacéuticas", "pharmaceutical"],
          },
          {
            title: "Métodos de Referencia",
            url: "/catalogs/reference-methods-cat",
            icon: BookOpen,
            allowedPermissions: ["LECTURA"],
            keywords: ["metodos", "métodos", "referencia", "reference methods"],
          },
          {
            title: "Nombres Comerciales",
            url: "/catalogs/commercial-names-cat",
            icon: Tags,
            allowedPermissions: ["LECTURA"],
            keywords: ["nombres comerciales", "commercial names"],
          },
          {
            title: "Nombres Genéricos",
            url: "/catalogs/generic-names-cat",
            icon: List,
            allowedPermissions: ["LECTURA"],
            keywords: ["nombres genericos", "nombres genéricos", "generic names"],
          },
          {
            title: "Tipos de Muestra",
            url: "/catalogs/samples-type-cat",
            icon: Droplet,
            allowedPermissions: ["LECTURA"],
            keywords: ["tipos de muestra", "muestras", "samples type"],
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
            keywords: ["asignacion", "asignación", "pruebas", "analisis", "análisis"],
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
            keywords: ["bitacora", "bitácora", "recepcion", "recepción", "muestras"],
          },
          {
            title: "Clientes",
            url: "/clients-cat",
            icon: Users,
            allowedPermissions: ["LECTURA"],
            keywords: ["clientes", "clients"],
          },
          {
            title: "Detalles de Muestras",
            url: "/sample-details",
            icon: ScanSearch,
            allowedPermissions: ["LECTURA"],
            keywords: ["detalles", "muestras", "sample details"],
          },
        ],
      },
    ],
  },
]

function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

function checkAccess(
  allowedRoles: string[] | undefined,
  allowedPermissions: string[] | undefined,
  userRoles: string[],
  userPermissions: string[]
) {
  if (allowedRoles && allowedRoles.length > 0) {
    const hasRole = userRoles.some((role) => allowedRoles.includes(role))
    if (!hasRole) return false
  }

  if (allowedPermissions && allowedPermissions.length > 0) {
    const hasPermission = userPermissions.some((perm) =>
      allowedPermissions.includes(perm)
    )
    if (!hasPermission) return false
  }

  return true
}

function buildSearchItems(
  groups: NavGroup[],
  userRoles: string[],
  userPermissions: string[]
): SearchItem[] {
  const items: SearchItem[] = []

  groups.forEach((group) => {
    group.items.forEach((module) => {
      const canAccessModule = checkAccess(
        module.allowedRoles,
        module.allowedPermissions,
        userRoles,
        userPermissions
      )

      if (!canAccessModule) return

      if (module.url && module.url !== "#") {
        items.push({
          title: module.title,
          url: module.url,
          group: group.label,
          icon: module.icon,
          keywords: module.keywords,
        })
      }

      module.items?.forEach((subItem) => {
        const canAccessSubItem = checkAccess(
          subItem.allowedRoles,
          subItem.allowedPermissions,
          userRoles,
          userPermissions
        )

        if (!canAccessSubItem) return

        items.push({
          title: subItem.title,
          url: subItem.url,
          group: group.label,
          parent: module.title,
          icon: subItem.icon ?? module.icon,
          keywords: [
            module.title,
            subItem.title,
            ...(subItem.keywords ?? []),
            ...(module.keywords ?? []),
          ],
        })
      })
    })
  })

  return items
}

export function CommandSearch({ open, onOpenChange }: CommandSearchProps) {
  const navigate = useNavigate()
  const commandRef = React.useRef<HTMLDivElement>(null)

  const authUser = useSelector((state: any) => state.auth.user)

  const userRoles = React.useMemo<string[]>(() => {
    if (Array.isArray(authUser?.roles)) return authUser.roles
    if (authUser?.roles) return [authUser.roles]
    return []
  }, [authUser?.roles])

  const userPermissions = React.useMemo<string[]>(() => {
    if (Array.isArray(authUser?.permissions)) return authUser.permissions
    if (authUser?.permissions) return [authUser.permissions]
    return []
  }, [authUser?.permissions])

  const searchItems = React.useMemo(
    () => buildSearchItems(navGroups, userRoles, userPermissions),
    [userRoles, userPermissions]
  )

  const groupedItems = React.useMemo(() => {
    return searchItems.reduce((acc, item) => {
      if (!acc[item.group]) acc[item.group] = []
      acc[item.group].push(item)
      return acc
    }, {} as Record<string, SearchItem[]>)
  }, [searchItems])

  const handleSelect = (url: string) => {
    navigate(url)
    onOpenChange(false)

    if (commandRef.current) {
      commandRef.current.style.transform = "scale(0.96)"

      setTimeout(() => {
        if (commandRef.current) {
          commandRef.current.style.transform = ""
        }
      }, 100)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[640px] overflow-hidden border border-zinc-200 p-0 shadow-2xl dark:border-zinc-800">
        <DialogTitle className="sr-only">Buscador de módulos</DialogTitle>

        <Command
          ref={commandRef}
          className="transition-transform duration-100 ease-out"
          filter={(value, search, keywords) => {
            const normalizedValue = normalizeText(value)
            const normalizedSearch = normalizeText(search)
            const normalizedKeywords = keywords?.map(normalizeText) ?? []

            if (normalizedValue.includes(normalizedSearch)) return 1

            if (
              normalizedKeywords.some((keyword) =>
                keyword.includes(normalizedSearch)
              )
            ) {
              return 1
            }

            return 0
          }}
        >
          <CommandInput placeholder="Buscar módulo..." autoFocus />

          <CommandList>
            <CommandEmpty>No se encontraron módulos.</CommandEmpty>

            {Object.entries(groupedItems).map(([group, items]) => (
              <CommandGroup key={group} heading={group}>
                {items.map((item) => {
                  const Icon = item.icon

                  return (
                    <CommandItem
                      key={item.url}
                      value={`${item.title} ${item.parent ?? ""}`}
                      keywords={item.keywords}
                      onSelect={() => handleSelect(item.url)}
                    >
                      {Icon && (
                        <Icon className="h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400" />
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{item.title}</p>

                        {item.parent && (
                          <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                            {item.parent}
                          </p>
                        )}
                      </div>
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}

export function SearchTrigger({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="relative inline-flex h-8 w-full items-center justify-start gap-2 whitespace-nowrap rounded-md border border-input bg-background px-3 py-1 text-sm font-medium text-muted-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 sm:pr-12 md:w-36 lg:w-56"
    >
      <Search className="mr-2 h-3.5 w-3.5" />

      <span>Buscar...</span>

      <kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-4 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
        <span className="text-xs">⌘</span>K
      </kbd>
    </button>
  )
}