import { z } from "zod"

export const schema = z.object({
  id: z.number(),
  encabezado: z.string(),
  tipo: z.string(),
  estado: z.string(),
  objetivo: z.string(),
  limite: z.string(),
  revisor: z.string(),
})

export type Task = z.infer<typeof schema>
