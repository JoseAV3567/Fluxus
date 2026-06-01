"use client"

import { ChevronRight, type LucideIcon } from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

type NavSubItem = {
  title: string
  url: string
  icon?: LucideIcon
  isActive?: boolean
}

type NavItem = {
  title: string
  url: string
  icon?: LucideIcon
  isActive?: boolean
  items?: NavSubItem[]
}

export function NavMain({
  label,
  items,
}: {
  label: string
  items: NavItem[]
}) {
  const location = useLocation()

  const shouldBeOpen = (item: NavItem) => {
    if (item.isActive) return true
    return item.items?.some((subItem) => location.pathname === subItem.url) || false
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>

      <SidebarMenu>
        {items.map((item) => {
          const Icon = item.icon

          return (
            <Collapsible
              key={item.title}
              asChild
              defaultOpen={shouldBeOpen(item)}
              className="group/collapsible"
            >
              <SidebarMenuItem>
                {item.items?.length ? (
                  <>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        tooltip={item.title}
                        className="cursor-pointer"
                        isActive={shouldBeOpen(item)}
                      >
                        {Icon && <Icon className="h-4 w-4 shrink-0" />}

                        <span>{item.title}</span>

                        <ChevronRight className="ml-auto h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items.map((subItem) => {
                          const SubIcon = subItem.icon

                          return (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton
                                asChild
                                className="cursor-pointer"
                                isActive={location.pathname === subItem.url}
                              >
                                <Link
                                  to={subItem.url}
                                  target={
                                    item.title === "Auth Pages" ||
                                      item.title === "Errors"
                                      ? "_blank"
                                      : undefined
                                  }
                                  rel={
                                    item.title === "Auth Pages" ||
                                      item.title === "Errors"
                                      ? "noopener noreferrer"
                                      : undefined
                                  }
                                >
                                  {SubIcon && (
                                    <SubIcon className="h-4 w-4 shrink-0" />
                                  )}

                                  <span>{subItem.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          )
                        })}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </>
                ) : (
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    className="cursor-pointer"
                    isActive={location.pathname === item.url}
                  >
                    <Link to={item.url}>
                      {Icon && <Icon className="h-4 w-4 shrink-0" />}
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            </Collapsible>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}