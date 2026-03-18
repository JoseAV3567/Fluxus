"use client"

import { useState } from "react"
import { useSelector } from "react-redux"
import { selectCurrentPermissions } from "@/app/states/auth" // Ajusta la ruta a tu store

import { Button } from "@/components/ui/button"
import { Dialog, DialogTrigger } from "@/components/ui/dialog"
import { Plus } from "lucide-react"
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

export function UserFormDialog({ onAddUser }: UserFormDialogProps) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  // 💡 USAMOS EL PERMISO EXACTO DE TU IMAGEN
  const userPermissions = useSelector(selectCurrentPermissions) || []
  const canAdd = userPermissions.includes("AGREGAR")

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

  // 💡 SI NO TIENE EL PERMISO, DESAPARECEMOS EL BOTÓN
  if (!canAdd) return null

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          className="cursor-pointer"
          onClick={() => navigate("/users-cat/add")}
        >
          <Plus className="mr-2 h-4 w-4" />
          Agregar Usuario
        </Button>
      </DialogTrigger>
    </Dialog>
  )
}