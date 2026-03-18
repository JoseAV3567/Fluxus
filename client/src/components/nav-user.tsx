"use client"

import { useState, useEffect } from "react"
import {
  EllipsisVertical,
  LogOut,
  Bell,
  CircleUser,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser } from "@/app/states/auth"

import {
  useGetNotificationByUserQuery,
  usePutNotificationMutation
} from "@/services/notification.services"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

// --- CONFIGURACIÓN DE COLORES ---
const CATEGORY_STYLES = {
  URGENTE: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  IMPORTANTE: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
  AVISO: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
  NORMAL: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
}

// --- FUNCIÓN PARA FORMATEAR LA FECHA ---
const formatRelativeTime = (dateString: string) => {
  if (!dateString) return "Ahora";
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Hace un momento";
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `Hace ${diffInMinutes} min`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `Hace ${diffInHours} hrs`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return "Ayer";
  return `Hace ${diffInDays} días`;
};

export function NavUser({
  user: defaultUserProp,
}: {
  user: {
    name: string
    email: string
    avatar: string
  }
}) {
  const { isMobile } = useSidebar()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const currentUser = useSelector(selectCurrentUser)

  // 1. Traemos la data cruda del backend (Recuperé el pollingInterval)
  const { data: fetchedNotifications = [] } = useGetNotificationByUserQuery(
    { id: currentUser?.id },
    { 
      skip: !currentUser?.id, 
      refetchOnFocus: true,
      pollingInterval: 10000 // Para que se actualice solo cada 10 seg
    }
  )

  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    // Aquí puedes dejarlo sin la condición del length para que si se vacían, también actualice la UI
    setNotifications(fetchedNotifications)
  }, [fetchedNotifications])

  const [updateNotification] = usePutNotificationMutation()

  const handleLogout = () => {
    dispatch(logOut())
    navigate("/login")
  }

  const AvatarImage = () => {
    const photo = defaultUserProp.avatar || currentUser?.photo;
    if (photo) {
      return (
        <img
          src={photo}
          alt={defaultUserProp.name}
          className="h-full w-full object-cover rounded-lg"
        />
      )
    }
    return <CircleUser className="size-6 text-muted-foreground" />
  }

  const unreadCount = notifications.filter((n: any) => !n.is_read).length

  // --- LÓGICA PARA EL PARPADEO ---
  // Revisa si alguna notificación no leída es URGENTE o IMPORTANTE
  const hasUrgentOrImportant = notifications.some(
    (n: any) => !n.is_read && (n.type_notification?.toUpperCase() === "URGENTE" || n.type_notification?.toUpperCase() === "IMPORTANTE")
  )

  const handleOpenNotifications = (isOpen: boolean) => {
    if (isOpen && unreadCount > 0) {
      setNotifications(prev => prev.map(noti => ({ ...noti, is_read: true })))

      const unreadNotis = notifications.filter((n: any) => !n.is_read)

      unreadNotis.forEach((noti: any) => {
        updateNotification({
          id: noti.id,
          data: { is_read: true }
        }).catch(err => console.error("Error al actualizar notificación", err))
      })
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground cursor-pointer"
            >
              <div className="relative">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted overflow-hidden">
                  <AvatarImage />
                </div>
                {unreadCount > 0 && (
                  <span className={`absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white border-2 border-background z-10 ${hasUrgentOrImportant ? 'animate-pulse' : ''}`}>
                    {unreadCount > 9 ? '+9' : unreadCount}
                  </span>
                )}
              </div>

              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{defaultUserProp.name}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {defaultUserProp.email}
                </span>
              </div>
              <EllipsisVertical className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted overflow-hidden">
                  <AvatarImage />
                </div>

                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{defaultUserProp.name}</span>
                  <span className="text-muted-foreground truncate text-xs">
                    {defaultUserProp.email}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>

              <DropdownMenuItem className="cursor-pointer">
                <CircleUser className="mr-2 size-4" />
                Información personal
              </DropdownMenuItem>

              <DropdownMenuSub onOpenChange={handleOpenNotifications}>
                <DropdownMenuSubTrigger className="cursor-pointer">
                  <div className="relative mr-2">
                    <Bell className="size-4" />
                    {unreadCount > 0 && (
                      <span className={`absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white transition-all duration-300 ${hasUrgentOrImportant ? 'animate-pulse' : ''}`}>
                        {unreadCount > 9 ? '+9' : unreadCount}
                      </span>
                    )}
                  </div>
                  Notificaciones
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent
                    className="w-80 rounded-lg p-2 shadow-lg"
                    sideOffset={8}
                  >
                    <div className="flex items-center justify-between px-2 pb-2 pt-1 border-b">
                      <span className="text-sm font-semibold">Tus Notificaciones</span>
                    </div>

                    <div className="flex flex-col gap-1 mt-2 max-h-[350px] overflow-y-auto pr-1">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-muted-foreground">
                          No tienes notificaciones
                        </div>
                      ) : (
                        notifications.map((noti: any) => {
                          const catKey = noti.type_notification?.toUpperCase() || "NORMAL";
                          const styleClass = CATEGORY_STYLES[catKey as keyof typeof CATEGORY_STYLES] || CATEGORY_STYLES.NORMAL;

                          const isUnread = !noti.is_read;
                          
                          // Verifica si esta notificación en particular debe parpadear (no leída + urgente/importante)
                          const isBlinkingCategory = isUnread && (catKey === "URGENTE" || catKey === "IMPORTANTE");

                          return (
                            <DropdownMenuItem
                              key={noti.id}
                              className="flex flex-col items-start gap-1 p-3 cursor-pointer rounded-md bg-muted/30 focus:bg-muted/60 transition-colors"
                            >
                              <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2 overflow-hidden">
                                  <div className={`h-2 w-2 rounded-full shrink-0 transition-colors duration-300 ${isUnread ? 'bg-blue-500' : 'bg-transparent'}`}></div>

                                  <span className={`text-sm truncate transition-colors duration-300 ${isUnread ? 'font-semibold' : 'font-medium'}`}>
                                    {noti.title}
                                  </span>

                                  {/* Aquí le pasamos el animate-pulse a la etiqueta interna */}
                                  <span className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm shrink-0 ${styleClass} ${isBlinkingCategory ? 'animate-pulse' : ''}`}>
                                    {noti.type_notification}
                                  </span>
                                </div>

                                <span className="text-[10px] text-muted-foreground shrink-0 pl-2">
                                  {formatRelativeTime(noti.creation_date)}
                                </span>
                              </div>

                              <p className={`text-xs line-clamp-2 ml-4 transition-colors duration-300 ${isUnread ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {noti.description}
                              </p>
                            </DropdownMenuItem>
                          )
                        })
                      )}
                    </div>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>

            </DropdownMenuGroup>
            <DropdownMenuSeparator />

            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600">
              <LogOut className="mr-2 size-4" />
              Cerrar Sesión
            </DropdownMenuItem>

          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}