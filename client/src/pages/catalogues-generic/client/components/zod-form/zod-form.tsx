import { z } from "zod"

// -*- ESQUEMA DE VALIDACIÓN DEL CLIENTE -*-
export const clientFormSchema = z.object({
    // Datos Generales (Client)
    name: z.string().min(1, "EL NOMBRE ES OBLIGATORIO").max(255),
    status: z.string().min(1, "EL ESTATUS ES REQUERIDO"),
    phone: z.string().max(50).optional().nullable(),
    email: z.string().email("FORMATO INVÁLIDO").max(255).optional().nullable(),
    category: z.string().max(100).optional().nullable(),
    notes: z.string().optional().or(z.literal("")),

    // Información Financiera (FinancialInformation) - 1 a 1
    financial_info: z.object({
        account_number: z.string().min(1, "NÚMERO DE CUENTA REQUERIDO"),
        currency_type: z.string().min(1, "TIPO DE MONEDA REQUERIDO"),
        credit_limit: z.coerce.number().min(0, "EL LÍMITE DEBE SER POSITIVO"),
        rfc: z.string().toUpperCase().min(12).max(13),
    }),

    // Contactos (ClientContact) - Array
    contacts: z.array(z.object({
        name: z.string().min(1, "NOMBRE REQUERIDO"),
        position: z.string().optional().nullable(),
        phone: z.string().optional().nullable(),
        title: z.string().optional().nullable(),
        treatment: z.string().optional().nullable(),
        email: z.string().email("FORMATO INVÁLIDO").optional().nullable(),
    })).nonempty("DEBE AGREGAR AL MENOS UN CONTACTO"),

    // Direcciones (ClientAddress) - Array
    addresses: z.array(z.object({
        street: z.string().min(1, "CALLE REQUERIDA"),
        neighborhood: z.string().min(1, "COLONIA REQUERIDA"),
        delegation: z.string().optional().nullable(), // Delegación
        exterior_number: z.string().min(1, "NO. EXTERIOR REQUERIDO"),
        interior_number: z.string().optional().nullable(),
        zip_code: z.string().min(5, "CÓDIGO POSTAL INVÁLIDO"),
        country: z.string().min(1, "PAÍS REQUERIDO"),
        state: z.string().min(1, "ESTADO REQUERIDO"),
        city: z.string().min(1, "CIUDAD REQUERIDA"),
        address_type: z.string().min(1, "TIPO DE DIRECCIÓN REQUERIDO"),
    })).nonempty("DEBE AGREGAR AL MENOS UNA DIRECCIÓN"),

    // Muestras (ClientSample) - Array
    samples: z.array(z.object({
        letter_name: z.string().min(1, "NOMBRE DE CARTA REQUERIDO"),
        client_code: z.string().min(1, "CLAVE DE CLIENTE REQUERIDA"),
        required_date: z.string().min(1, "FECHA REQUERIDA"),
    })).optional(),
})

// Exportamos el tipo inferido para usarlo en el formulario
export type ClientFormValues = z.infer<typeof clientFormSchema>