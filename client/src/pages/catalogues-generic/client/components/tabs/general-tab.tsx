import { FormInput } from "@/components/ui/input"

interface GeneralTabProps {
    control: any;
    statusOptions: any[];
    // Eliminamos categoryOptions de la interfaz
}

const CLIENT_CATEGORY_OPTIONS = [
    { value: "LEAD", label: "LEAD / CONTACTO" },
    { value: "PROSPECTO", label: "PROSPECTO" },
    { value: "CLIENTE_NUEVO", label: "CLIENTE NUEVO" },
    { value: "CLIENTE_ACTIVO", label: "CLIENTE ACTIVO" },
    // { value: "CLIENTE_RECURRENTE", label: "CLIENTE RECURRENTE" },
    // { value: "CLIENTE_INACTIVO", label: "CLIENTE INACTIVO (EX-CLIENTE)" },
    // { value: "PERDIDO", label: "PERDIDO / RECHAZADO" }
];
export function GeneralTab({ control, statusOptions }: GeneralTabProps) {
    return (
        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                    <FormInput
                        control={control}
                        name="name"
                        label="Nombre o Razón Social"
                        placeholder="EJ. EMPRESA S.A. DE C.V."
                        className="uppercase"
                        required
                    />
                </div>

                <FormInput control={control} name="status" label="Estatus" options={statusOptions} required />

                <FormInput
                    control={control}
                    name="category"
                    label="Categoría Cliente"
                    options={CLIENT_CATEGORY_OPTIONS}
                    placeholder="SELECCIONA UNA CATEGORÍA"
                />

                <FormInput control={control} name="phone" label="Teléfono General" placeholder="EJ. 55 1234 5678" type="tel" maxLength={20} />
                <FormInput control={control} name="email" label="Correo Electrónico General" placeholder="EJ. CONTACTO@EMPRESA.COM" type="email" />
            </div>

            <div className="pt-4 border-t border-border/40">
                <FormInput
                    control={control}
                    name="notes"
                    label="Notas / Observaciones"
                    placeholder="EJ. DETALLES ADICIONALES SOBRE EL CLIENTE..."
                    className="uppercase min-h-[100px]"
                    isTextarea
                />
            </div>
        </div>
    )
}