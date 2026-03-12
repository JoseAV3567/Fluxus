import { type ColumnDef } from "@tanstack/react-table"
import { EllipsisVertical, Pencil, RotateCcw, History } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu"

export interface User {
  id: number
  username: string
  email: string
  avatar: string | null
  roles: string[]
  permissions: string[]
  is_active: boolean
  last_login: string
  days_to_expire: number
  expiration_status: string
  status_name: string
  is_superuser: boolean
  password_history?: { id: number; date_created: string }[]
}

const pastelColors = [
  "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
  "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
  "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
  "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
  "bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300",
  "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/30 dark:text-fuchsia-300",
  "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300",
  "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300",
  "bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-300",
  "bg-stone-100 text-stone-800 dark:bg-stone-900/30 dark:text-stone-300",
  "bg-zinc-100 text-zinc-800 dark:bg-zinc-900/30 dark:text-zinc-300"
]

export const getUniqueBadgeColor = (text: string, colIndex: number, rowIndex: number = 0) => {
  if (!text) return pastelColors[0]
  let hash = 0
  const combinedStr = `${text}-${colIndex}-${rowIndex}`
  for (let i = 0; i < combinedStr.length; i++) {
    hash = combinedStr.charCodeAt(i) + ((hash << 5) - hash)
  }
  const finalIndex = Math.abs(hash + colIndex * 7) % pastelColors.length
  return pastelColors[finalIndex]
}

export interface ColumnActions {
  navigate: (path: string) => void
  onDeleteUser?: (id: number) => void
  onResetPassword?: (id: number) => void
  onRestoreHistory?: (userId: number, historyId: number) => void
  userPermissions: string[]
}

// 💡 AQUÍ ESTÁ EL EXPORT QUE TE MARCABA ERROR
export const getColumns = ({ navigate, onDeleteUser, onResetPassword, onRestoreHistory, userPermissions }: ColumnActions): ColumnDef<User>[] => [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center w-10">
        <Checkbox
          checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center w-10">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      </div>
    ),
  },
  {
    accessorKey: "username",
    header: "Usuario",
    cell: ({ row }) => {
      const user = row.original
      const initial = user.username ? user.username.substring(0, 2) : "??"

      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8 shrink-0">
            {user.avatar && (
              <AvatarImage src={user.avatar} alt={`Avatar de ${user.username}`} className="object-cover" />
            )}
            <AvatarFallback className="text-[10px] font-bold uppercase bg-muted">
              {initial}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="font-medium text-sm truncate">{user.username || "Sin usuario"}</span>
            <span className="text-[11px] text-muted-foreground truncate">{user.email || "Sin correo"}</span>
          </div>
        </div>
      )
    },
  },
  {
    accessorKey: "roles",
    header: () => <div className="text-center">Roles</div>,
    cell: ({ row }) => {
      const rolesValue = row.getValue("roles")
      const roles = Array.isArray(rolesValue) ? rolesValue : []

      return (
        <div className="flex flex-wrap justify-center gap-1">
          {roles.map((role, i) => (
            <Badge key={i} variant="secondary" className={`border-transparent font-normal ${getUniqueBadgeColor(role, 1, row.index)}`}>
              {role}
            </Badge>
          ))}
        </div>
      )
    },
  },
  {
    accessorKey: "permissions",
    header: () => <div className="text-center">Permisos</div>,
    cell: ({ row }) => {
      const permissionsValue = row.getValue("permissions")
      const permissions = Array.isArray(permissionsValue) ? permissionsValue : []

      return (
        <div className="flex flex-wrap justify-center gap-1">
          {permissions.map((p, i) => (
            <Badge key={i} variant="outline" className={`border-transparent font-normal ${getUniqueBadgeColor(p, 2, row.index)}`}>
              {p}
            </Badge>
          ))}
        </div>
      )
    },
  },
  {
    accessorKey: "last_login",
    header: () => <div className="text-center">Último Acceso</div>,
    cell: ({ row }) => (
      <div className="text-center text-xs text-muted-foreground whitespace-nowrap px-2">
        {row.getValue("last_login") || "—"}
      </div>
    ),
  },
  {
    accessorKey: "days_to_expire",
    header: () => <div className="text-center">Días Expira</div>,
    cell: ({ row }) => {
      const days = row.getValue("days_to_expire") as number
      const colorClass = days < 10
        ? "bg-red-100 text-red-700"
        : getUniqueBadgeColor(String(days), 3, row.index)

      return (
        <div className="flex justify-center">
          <Badge className={`${colorClass} border-transparent font-medium`}>
            {days ?? 0} d
          </Badge>
        </div>
      )
    },
  },
  {
    accessorKey: "expiration_status",
    header: () => <div className="text-center">Estatus Días</div>,
    cell: ({ row }) => {
      const val = row.getValue("expiration_status") as string
      return (
        <div className="flex justify-center">
          <Badge variant="outline" className={`${getUniqueBadgeColor(val || "N/A", 4, row.index)} border-transparent`}>
            {val || "—"}
          </Badge>
        </div>
      )
    },
  },
  {
    accessorKey: "status_name",
    header: () => <div className="text-center">Estado</div>,
    cell: ({ row }) => {
      const val = row.getValue("status_name") as string
      return (
        <div className="flex justify-center">
          <Badge className={`${getUniqueBadgeColor(val || "N/A", 5, row.index)} border-transparent font-semibold`}>
            {val || "—"}
          </Badge>
        </div>
      )
    },
  },
  {
    id: "actions",
    header: "Acciones",
    cell: ({ row }) => {
      const user = row.original
      const history = user.password_history || []

      // 💡 VALIDAMOS SI TIENE PERMISO DE ESCRITURA
      const canEdit = userPermissions.includes("ESCRITURA")

      return (
        <div className="flex items-center gap-2">
          {/* 💡 SI TIENE PERMISO DE ESCRITURA, MOSTRAMOS LOS BOTONES */}
          {canEdit && (
            <>
              {/* BOTÓN EDITAR */}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 cursor-pointer"
                onClick={() => navigate(`/users-cat/edit/${user.id}`)}
              >
                <Pencil className="size-4" />
                <span className="sr-only">Edit user</span>
              </Button>

              {/* MENÚ DE CONTRASEÑAS (TRES PUNTITOS) */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 cursor-pointer">
                    <EllipsisVertical className="size-4" />
                    <span className="sr-only">More actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    className="cursor-pointer text-orange-600 font-medium focus:text-orange-700"
                    onClick={() => onResetPassword?.(user.id)}
                  >
                    Resetear Clave a Default
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="cursor-pointer">
                      <RotateCcw className="mr-2 size-4" />
                      <span>Restaurar Historial</span>
                    </DropdownMenuSubTrigger>
                    <DropdownMenuPortal>
                      <DropdownMenuSubContent className="w-48">
                        {history.length > 0 ? (
                          history.map((item) => {
                            const fecha = new Date(item.date_created).toLocaleDateString("es-MX", {
                              day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                            })
                            return (
                              <DropdownMenuItem
                                key={item.id}
                                className="cursor-pointer text-xs flex items-center"
                                onClick={() => onRestoreHistory?.(user.id, item.id)}
                              >
                                <History className="mr-2 size-3 text-muted-foreground" />
                                {fecha}
                              </DropdownMenuItem>
                            )
                          })
                        ) : (
                          <div className="px-2 py-3 text-xs text-muted-foreground italic text-center">
                            Sin historial previo
                          </div>
                        )}
                      </DropdownMenuSubContent>
                    </DropdownMenuPortal>
                  </DropdownMenuSub>

                  <DropdownMenuSeparator />
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
      )
    },
  },
]