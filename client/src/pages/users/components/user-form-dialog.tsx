"use client"

import { useState } from "react"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus, ChevronDown } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useNavigate } from "react-router-dom"


const userFormSchema = z.object({
  name: z.string().min(2, {
    message: "El nombre debe tener al menos 2 caracteres.",
  }),
  email: z.string().email({
    message: "Por favor, ingresa un correo electrónico válido.",
  }),
  role: z.array(z.string()).min(1, {
    message: "Por favor, selecciona al menos un rol.",
  }),
  plan: z.string().min(1, {
    message: "Por favor, selecciona un plan.",
  }),
  billing: z.string().min(1, {
    message: "Por favor, selecciona un método de facturación.",
  }),
  status: z.string().min(1, {
    message: "Por favor, selecciona un estado.",
  }),
})

type UserFormValues = z.infer<typeof userFormSchema>

interface UserFormDialogProps {
  onAddUser: (user: UserFormValues) => void
}

const opcionesRoles = [
  { label: "Administrador", value: "Admin" },
  { label: "Autor", value: "Author" },
  { label: "Editor", value: "Editor" },
  { label: "Mantenedor", value: "Maintainer" },
  { label: "Suscriptor", value: "Subscriber" },
]

export function UserFormDialog({ onAddUser }: UserFormDialogProps) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: "",
      email: "",
      role: [],
      plan: "",
      billing: "",
      status: "",
    },
  })

  function onSubmit(data: UserFormValues) {
    onAddUser(data)
    form.reset()
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="cursor-pointer"
          onClick={() => navigate("/users-cat/add")} // Agrega el "/" al inicio
        >
          <Plus className="mr-2 h-4 w-4" />
          Agregar Usuario
        </Button>
      </DialogTrigger>

    </Dialog>
  )
}