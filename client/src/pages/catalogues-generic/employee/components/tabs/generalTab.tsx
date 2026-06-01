import { FormInput } from "@/components/ui/input"
import {
    GENDER_OPTIONS,
    DEGREE_OPTIONS,
    CONTRACT_TYPE_OPTIONS
} from "@/utils/choices"

interface GeneralTabProps {
    control: any;
    departmentOptions: any[];
    positionOptions: any[];
    statusOptions: any[];
    managerOptions: any[];
}

export function GeneralTab({
    control,
    departmentOptions,
    positionOptions,
    statusOptions,
    managerOptions
}: GeneralTabProps) {
    return (
        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* --- DATOS PERSONALES --- */}
                <FormInput control={control} name="first_name" label="Nombres" placeholder="EJ. JUAN PABLO" className="uppercase" required />
                <FormInput control={control} name="father_last_name" label="Apellido Paterno" placeholder="EJ. PÉREZ" className="uppercase" required />
                <FormInput control={control} name="mother_last_name" label="Apellido Materno" placeholder="EJ. LÓPEZ" className="uppercase" required />

                <FormInput control={control} name="gender" label="Género" options={GENDER_OPTIONS} required />
                <FormInput control={control} name="rfc" label="RFC" placeholder="EJ. VECJ880326XXX" className="uppercase" required />
                <FormInput control={control} name="curp" label="CURP" placeholder="EJ. VECJ880326HDFRXX0" className="uppercase" required />

                <FormInput control={control} name="birth_date" label="Fecha de Nacimiento" type="date" required />
                <FormInput control={control} name="email" label="Correo Electrónico" placeholder="EJ. CORREO@EMPRESA.COM" type="email" required />
                <div className="hidden md:block"></div>

                <hr className="md:col-span-3 border-border/40 my-2" />

                {/* --- DATOS LABORALES --- */}
                <FormInput control={control} name="department" label="Departamento" options={departmentOptions} required />
                <FormInput control={control} name="position" label="Puesto" options={positionOptions} required />
                <FormInput control={control} name="status" label="Estatus" options={statusOptions} required />

                <FormInput control={control} name="contract_type" label="Tipo de Contrato" options={CONTRACT_TYPE_OPTIONS} required />

                {/* --- JEFE DIRECTO --- */}
                <FormInput control={control} name="direct_manager" label="Jefe Directo" options={managerOptions} placeholder="SELECCIONA (OPCIONAL)" />

                <FormInput control={control} name="degree" label="Grado Académico" options={DEGREE_OPTIONS} required />

                <FormInput control={control} name="hire_date" label="Fecha de Alta" type="date" required disabled />
                <FormInput control={control} name="termination_date" label="Fecha de Baja" type="date" />
                <div className="hidden md:block"></div>
            </div>

            <FormInput control={control} name="notes" label="Notas Generales" placeholder="EJ. OBSERVACIONES ADICIONALES SOBRE LA CONTRATACIÓN..." className="uppercase min-h-[100px]" isTextarea />
        </div>
    )
}