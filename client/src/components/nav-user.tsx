"use client"

import { useState, useEffect, useRef } from "react"
import {
  EllipsisVertical,
  LogOut,
  Bell,
  CircleUser,
  Camera,
  Loader2
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { logOut, selectCurrentUser, selectCurrentRole } from "@/app/states/auth"

import {
  useGetNotificationByUserQuery,
  usePutNotificationMutation
} from "@/services/notification.services"

// Importamos el servicio para actualizar el usuario y las alertas
import { usePutUserMutation } from '@/services/users.services'
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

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
  const currentRole = useSelector(selectCurrentRole)

  // Estados para el cambio de foto
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [localAvatar, setLocalAvatar] = useState<string | null>(null)
  const [updateUser, { isLoading: isUpdatingAvatar }] = usePutUserMutation()

  // 1. Traemos la data cruda del backend
  const { data: fetchedNotifications = [] } = useGetNotificationByUserQuery(
    { id: currentUser?.id },
    {
      skip: !currentUser?.id,
      refetchOnFocus: true,
      pollingInterval: 10000
    }
  )

  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    setNotifications(fetchedNotifications)
  }, [fetchedNotifications])

  const [updateNotification] = usePutNotificationMutation()

  const handleLogout = () => {
    dispatch(logOut())
    navigate("/login")
  }

  // --- LÓGICA PARA CAMBIAR AVATAR ---
  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !currentUser?.id) return

    // 1. Mostrar previsualización instantánea
    const reader = new FileReader()
    reader.onload = (e) => setLocalAvatar(e.target?.result as string)
    reader.readAsDataURL(file)

    // 2. Preparar FormData y enviar al backend
    const formData = new FormData()
    formData.append('avatar', file)

    try {
      await updateUser({ id: currentUser.id, data: formData }).unwrap()
      showSuccessAlert('¡Foto actualizada!', 'Tu foto de perfil se ha guardado correctamente.')
    } catch (error: any) {
      const errorMessage = error?.data?.message || 'No se pudo actualizar la foto.'
      showErrorAlert('Error', errorMessage)
      setLocalAvatar(null) // Revertir si falla
    }
  }

  // --- Avatar dinámico ---
  const AvatarImageComponent = () => {
    // Prioridad: 1. Foto recién subida, 2. Foto del prop, 3. Foto de Redux
    const photo = localAvatar || defaultUserProp.avatar || currentUser?.photo;
    if (photo) {
      return (
        <img
          src={photo}
          alt={defaultUserProp.name}
          className="h-full w-full object-cover"
        />
      )
    }
    return <CircleUser className="size-6 text-muted-foreground" />
  }

  const unreadCount = notifications.filter((n: any) => !n.is_read).length

  // --- LÓGICA PARA EL PARPADEO ---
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

  const formattedRole = currentRole
    ? Array.isArray(currentRole)
      ? currentRole.join(", ")
      : String(currentRole)
    : null;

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
                  <AvatarImageComponent />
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
            className="w-(--radix-dropdown-menu-trigger-width) min-w-80 rounded-xl p-2"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-4 px-3 py-3 text-left text-sm">

                {/* --- CONTENEDOR INTERACTIVO PARA LA FOTO --- */}
                <div
                  className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted overflow-hidden shadow-sm border border-border/80 group cursor-pointer hover:border-primary/50 transition-all"
                  onClick={() => !isUpdatingAvatar && fileInputRef.current?.click()}
                  title="Cambiar foto de perfil"
                >
                  <AvatarImageComponent />

                  {/* Overlay oscuro al pasar el cursor (o spinner si está cargando) */}
                  <div className={`absolute inset-0 bg-black/50 flex flex-col items-center justify-center transition-opacity ${isUpdatingAvatar ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    {isUpdatingAvatar ? (
                      <Loader2 className="h-5 w-5 text-white animate-spin" />
                    ) : (
                      <Camera className="h-5 w-5 text-white" />
                    )}
                  </div>
                </div>

                {/* Input file oculto */}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleAvatarChange}
                  className="hidden"
                />

                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="font-semibold text-[16px] uppercase tracking-wide text-foreground">
                    {defaultUserProp.name}
                  </span>
                  <span className="text-muted-foreground break-all whitespace-normal text-[11px] mb-1.5 mt-0.5">
                    {defaultUserProp.email}
                  </span>
                  {formattedRole && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary/10 text-primary w-fit">
                      {formattedRole}
                    </span>
                  )}
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-2" />
            <DropdownMenuGroup>

              <DropdownMenuSub onOpenChange={handleOpenNotifications}>
                <DropdownMenuSubTrigger className="cursor-pointer py-2">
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
            <DropdownMenuSeparator className="my-2" />

            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer py-2 text-red-600 focus:text-red-600">
              <LogOut className="mr-2 size-4" />
              Cerrar Sesión
            </DropdownMenuItem>

          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}