import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useFieldArray, useWatch } from "react-hook-form" // <-- Agregamos useWatch
import { z } from "zod"
import { BaseLayout } from "@/components/layouts/base-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card"
import { FormInput } from "@/components/ui/input"
import { Form } from "@/components/ui/form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Save, PlusCircle, Trash2, Plus } from "lucide-react"
import { useState, useEffect, useRef } from "react" // <-- Agregamos useRef
import { useNavigate, useParams } from "react-router-dom"
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

// -*- ENDPOINTS Y SERVICIOS -*-
import {
    usePostEmployeeMutation,
    usePutEmployeeMutation,
    useGetEmployeeByIdQuery,
    useGetDepartmentSelectQuery,
    useGetPositionSelectQuery,
} from '@/services/roster.services'

import {
    useGetStatusSelectQuery,
    useGetCountrySelectQuery,
    useGetStateSelectQuery,
    useGetCitySelectQuery
} from '@/services/base.services'

// -*- CATÁLOGOS ESTÁTICOS -*-
const GENDER_OPTIONS = [
    { id: "M", name: "MASCULINO" },
    { id: "F", name: "FEMENINO" },
    { id: "NB", name: "NO BINARIO" },
    { id: "O", name: "OTRO" },
    { id: "PN", name: "PREFIERO NO DECIRLO" },
];

const RELATIONSHIP_OPTIONS = [
    { id: "PADRE", name: "PADRE" },
    { id: "MADRE", name: "MADRE" },
    { id: "CONYUGE", name: "CÓNYUGE / PAREJA" },
    { id: "HIJO", name: "HIJO (A)" },
    { id: "HERMANO", name: "HERMANO (A)" },
    { id: "ABUELO", name: "ABUELO (A)" },
    { id: "TIO", name: "TÍO (A)" },
    { id: "PRIMO", name: "PRIMO (A)" },
    { id: "AMIGO", name: "AMIGO (A)" },
    { id: "OTRO", name: "OTRO" },
];

const BLOOD_TYPE_OPTIONS = [
    { id: "A+", name: "A+" }, { id: "A-", name: "A-" },
    { id: "B+", name: "B+" }, { id: "B-", name: "B-" },
    { id: "AB+", name: "AB+" }, { id: "AB-", name: "AB-" },
    { id: "O+", name: "O+" }, { id: "O-", name: "O-" },
];

const ALLERGY_OPTIONS = [
    { id: "NINGUNA", name: "NINGUNA" },
    { id: "ALIMENTARIA", name: "ALERGIA ALIMENTARIA" },
    { id: "MEDICAMENTOS", name: "ALERGIA A MEDICAMENTOS" },
    { id: "POLEN", name: "ALERGIA AL POLEN / POLVO" },
    { id: "INSECTOS", name: "ALERGIA A PICADURAS" },
    { id: "LATEX", name: "ALERGIA AL LÁTEX" },
    { id: "OTRA", name: "OTRA ALERGIA" },
];

const CHRONIC_DISEASE_OPTIONS = [
    { id: "NINGUNA", name: "NINGUNA" },
    { id: "DIABETES", name: "DIABETES" },
    { id: "HIPERTENSION", name: "HIPERTENSIÓN ARTERIAL" },
    { id: "ASMA", name: "ASMA" },
    { id: "CARDIOPATIA", name: "ENFERMEDAD CARDÍACA" },
    { id: "EPILEPSIA", name: "EPILEPSIA" },
    { id: "TIROIDES", name: "PROBLEMAS DE TIROIDES" },
    { id: "INSUFICIENCIA_RENAL", name: "INSUFICIENCIA RENAL" },
    { id: "OTRA", name: "OTRA ENFERMEDAD" },
];

const DEGREE_OPTIONS = [
    { id: "SECUNDARIA", name: "SECUNDARIA" },
    { id: "PREPARATORIA", name: "PREPARATORIA / BACHILLERATO" },
    { id: "TECNICO", name: "TÉCNICO / CARRERA CORTA" },
    { id: "LICENCIATURA", name: "LICENCIATURA / INGENIERÍA" },
    { id: "MAESTRIA", name: "MAESTRÍA" },
    { id: "DOCTORADO", name: "DOCTORADO" },
    { id: "TRUNCA", name: "CARRERA TRUNCA" },
    { id: "OTRO", name: "OTRO" },
];

const CONTRACT_TYPE_OPTIONS = [
    { id: "INDETERMINADO", name: "TIEMPO INDETERMINADO" },
    { id: "DETERMINADO", name: "TIEMPO DETERMINADO" },
    { id: "HONORARIOS", name: "HONORARIOS / ASIMILADOS" },
    { id: "PRACTICAS", name: "PRÁCTICAS / BECARIO" },
    { id: "TEMPORADA", name: "POR TEMPORADA" },
    { id: "OTRO", name: "OTRO" },
];

// -*- ESQUEMA DE VALIDACIÓN -*-
const formSchema = z.object({
    first_name: z.string().min(1, "EL NOMBRE ES OBLIGATORIO").max(100, "MÁXIMO 100 CARACTERES"),
    father_last_name: z.string().min(1, "EL APELLIDO PATERNO ES OBLIGATORIO").max(100, "MÁXIMO 100 CARACTERES"),
    mother_last_name: z.string().max(100, "MÁXIMO 100 CARACTERES").optional(),
    gender: z.string().min(1, "EL GÉNERO ES REQUERIDO"),
    contract_type: z.string().optional(),
    degree: z.string().optional(),

    rfc: z.string()
        .trim()
        .toUpperCase()
        .max(13, "MÁXIMO 13 CARACTERES")
        .refine((val) => val === "" || val === undefined || /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/.test(val), {
            message: "FORMATO DE RFC INVÁLIDO (13 CARACTERES)",
        })
        .optional(),

    curp: z.string()
        .trim()
        .toUpperCase()
        .max(18, "MÁXIMO 18 CARACTERES")
        .refine((val) => val === "" || val === undefined || /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d$/.test(val), {
            message: "FORMATO DE CURP INVÁLIDO (18 CARACTERES)",
        })
        .optional(),

    birth_date: z.string().optional(),
    notes: z.string().max(500, "MÁXIMO 500 CARACTERES").optional(),
    hire_date: z.string().optional(),
    termination_date: z.string().nullable().optional(),
    email: z.string().max(100, "MÁXIMO 100 CARACTERES").email("CORREO INVÁLIDO").or(z.literal("")),
    department: z.string().min(1, "EL DEPARTAMENTO ES REQUERIDO"),
    position: z.string().min(1, "EL PUESTO ES REQUERIDO"),
    status: z.string().min(1, "EL ESTATUS ES REQUERIDO"),

    medical_record: z.object({
        blood_type: z.string().optional(),
        chronic_diseases: z.string().max(500, "MÁXIMO 500 CARACTERES").optional(),
        allergies: z.string().max(500, "MÁXIMO 500 CARACTERES").optional(),
        notes: z.string().max(500, "MÁXIMO 500 CARACTERES").optional(),
    }).optional(),

    emergency_contacts: z.array(z.object({
        name: z.string().min(1, "NOMBRE REQUERIDO").max(100, "MÁXIMO 100 CARACTERES"),
        relationship: z.string().min(1, "PARENTESCO REQUERIDO"),
        phone: z.string().min(10, "TELÉFONO REQUERIDO").max(50, "MÁXIMO 50 CARACTERES"),
        second_phone: z.string().max(50, "MÁXIMO 50 CARACTERES").optional(),
        email: z.string().max(100, "MÁXIMO 100 CARACTERES").optional(),
        address: z.string().max(100, "MÁXIMO 100 CARACTERES").optional(),
    })).nonempty("DEBE AGREGAR AL MENOS UN CONTACTO DE EMERGENCIA"),

    addresses: z.array(z.object({
        street: z.string().min(1, "CALLE REQUERIDA").max(100, "MÁXIMO 100 CARACTERES"),
        neighborhood: z.string().min(1, "COLONIA REQUERIDA").max(100, "MÁXIMO 100 CARACTERES"),
        exterior_number: z.string().min(1, "NÚMERO EXTERIOR REQUERIDO").max(50, "MÁXIMO 50 CARACTERES"),
        interior_number: z.string().max(50, "MÁXIMO 50 CARACTERES").optional(),
        zip_code: z.string().min(4, "C.P. REQUERIDO").max(20, "MÁXIMO 20 CARACTERES"),
        city: z.string().min(1, "MUNICIPIO REQUERIDO").max(100, "MÁXIMO 100 CARACTERES"),
        state: z.string().min(1, "ESTADO REQUERIDO").max(100, "MÁXIMO 100 CARACTERES"),
        country: z.string().min(1, "PAÍS REQUERIDO").max(100, "MÁXIMO 100 CARACTERES"),
    })).nonempty("DEBE AGREGAR AL MENOS UNA DIRECCIÓN"),
})

type EmployeeFormValues = z.infer<typeof formSchema>

const emptyContact = { name: "", relationship: "", phone: "", second_phone: "", email: "", address: "" };
const emptyAddress = { street: "", neighborhood: "", exterior_number: "", interior_number: "", zip_code: "", city: "", state: "", country: "" };


// 1️⃣ NUEVO SUB-COMPONENTE: Tarjeta individual de Dirección para manejar cascada independientemente
// 1️⃣ NUEVO SUB-COMPONENTE: Tarjeta individual de Dirección para manejar cascada independientemente
const AddressCard = ({ control, index, removeAddress, canRemove, setValue }: any) => {
    // Escuchamos los valores actuales de país y estado para esta fila en específico
    const countryId = useWatch({ control, name: `addresses.${index}.country` });
    const stateId = useWatch({ control, name: `addresses.${index}.state` });

    const prevCountryRef = useRef(countryId);
    const prevStateRef = useRef(stateId);

    // Validaciones explícitas: true solo si existe y no es un string vacío
    const hasValidCountry = Boolean(countryId && countryId !== "");
    const hasValidState = Boolean(stateId && stateId !== "");
    console.log(countryId !== "")


    // Consultas a la API con lógica de cascada
    const { data: countryOptions = [] } = useGetCountrySelectQuery({});
    
    const { data: stateOptions = [], isFetching: isLoadingStates } = useGetStateSelectQuery(
        { country__id: countryId },
        { skip: !hasValidCountry } // Usamos la validación explícita
    );
    
    const { data: cityOptions = [], isFetching: isLoadingCities } = useGetCitySelectQuery(
        { state__id: stateId },
        { skip: !hasValidState } // Usamos la validación explícita
    );

    // Efecto para limpiar los selects hijos si el usuario cambia de opinión en el padre
    useEffect(() => {
        if (prevCountryRef.current !== undefined && prevCountryRef.current !== countryId) {
            setValue(`addresses.${index}.state`, "");
            setValue(`addresses.${index}.city`, "");
        }
        prevCountryRef.current = countryId;
    }, [countryId, index, setValue]);

    useEffect(() => {
        if (prevStateRef.current !== undefined && prevStateRef.current !== stateId) {
            setValue(`addresses.${index}.city`, "");
        }
        prevStateRef.current = stateId;
    }, [stateId, index, setValue]);

    return (
        <div className="p-5 border border-border/60 rounded-xl bg-muted/10 shadow-sm transition-all hover:shadow-md space-y-5">
            <div className="flex justify-between items-center border-b border-border/50 pb-3">
                <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                    <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs">#{index + 1}</span>
                    Ubicación / Domicilio
                </h4>
                {canRemove && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-3"
                        onClick={() => removeAddress(index)}
                    >
                        <Trash2 className="h-4 w-4 mr-1.5" />
                        <span className="hidden sm:inline">Eliminar Dirección</span>
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                <div className="md:col-span-2">
                    <FormInput control={control} name={`addresses.${index}.street`} label="Calle" placeholder="EJ. AV. PASEO DE LA REFORMA" className="uppercase" required />
                </div>
                <FormInput control={control} name={`addresses.${index}.exterior_number`} label="No. Exterior" placeholder="EJ. 222" className="uppercase" required />
                <FormInput control={control} name={`addresses.${index}.interior_number`} label="No. Interior" placeholder="EJ. DEPTO 4B" className="uppercase" />

                <div className="md:col-span-2">
                    <FormInput control={control} name={`addresses.${index}.neighborhood`} label="Colonia" placeholder="EJ. JUÁREZ" className="uppercase" required />
                </div>
                <FormInput control={control} name={`addresses.${index}.zip_code`} label="Código Postal" placeholder="EJ. 06600" required />
                
                {/* Inputs en Cascada con bloqueos (disabled) */}
                <FormInput 
                    control={control} 
                    name={`addresses.${index}.country`} 
                    label="País" 
                    options={countryOptions} 
                    required 
                />
                <div className="md:col-span-2">
                    <FormInput 
                        control={control} 
                        name={`addresses.${index}.state`} 
                        label="Estado" 
                        options={stateOptions} 
                        disabled={!hasValidCountry || isLoadingStates} // Bloqueo explícito
                        required 
                    />
                </div>
                <div className="md:col-span-2">
                    <FormInput 
                        control={control} 
                        name={`addresses.${index}.city`} 
                        label="Municipio / Alcaldía" 
                        options={cityOptions} 
                        disabled={!hasValidState || isLoadingCities} // Bloqueo explícito
                        required 
                    />
                </div>
            </div>
        </div>
    );
};


// -*- MAIN COMPONENT -*-
export default function EmployeeSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const [submitType, setSubmitType] = useState<'save' | 'create_another'>('save')

    const today = new Date().toISOString().split('T')[0];

    const form = useForm<EmployeeFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            first_name: "", father_last_name: "", mother_last_name: "", gender: "",
            contract_type: "", degree: "", rfc: "", curp: "", birth_date: "", notes: "",
            hire_date: today,
            termination_date: "", email: "", department: "", position: "", status: "",
            medical_record: { blood_type: "", chronic_diseases: "", allergies: "", notes: "" },
            emergency_contacts: [emptyContact],
            addresses: [emptyAddress]
        },
    })

    const { fields: contactFields, append: appendContact, remove: removeContact } = useFieldArray({
        control: form.control,
        name: "emergency_contacts"
    })

    const { fields: addressFields, append: appendAddress, remove: removeAddress } = useFieldArray({
        control: form.control,
        name: "addresses"
    })

    const { data: employeeDataResponse, isLoading: isFetching } = useGetEmployeeByIdQuery(id, { skip: !isEditMode })
    const [postEmployee, { isLoading: isCreating }] = usePostEmployeeMutation()
    const [putEmployee, { isLoading: isUpdating }] = usePutEmployeeMutation()

    const { data: statusOptions = [] } = useGetStatusSelectQuery({})
    const { data: departmentOptions = [] } = useGetDepartmentSelectQuery({})
    const { data: positionOptions = [] } = useGetPositionSelectQuery({})

    const isSaving = isCreating || isUpdating

    useEffect(() => {
        if (isEditMode && employeeDataResponse) {
            const data = employeeDataResponse;
            form.reset({
                ...data,
                department: data.department?.toString() || "",
                position: data.position?.toString() || "",
                status: data.status?.toString() || "",
                medical_record: data.medical_record || { blood_type: "", chronic_diseases: "", allergies: "", notes: "" },
                emergency_contacts: data.emergency_contacts?.length > 0 ? data.emergency_contacts : [emptyContact],
                addresses: data.addresses?.length > 0 ? data.addresses.map((addr: any) => ({
                    ...addr,
                    country: addr.country?.toString() || "",
                    state: addr.state?.toString() || "",
                    city: addr.city?.toString() || "",
                })) : [emptyAddress],
            });
        }
    }, [isEditMode, employeeDataResponse, form])

    async function onSubmit(data: EmployeeFormValues) {
        try {
            if (isEditMode) {
                await putEmployee({ id, data }).unwrap()
            } else {
                await postEmployee(data).unwrap()
            }

            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode ? 'El empleado se ha actualizado correctamente.' : 'El nuevo empleado ha sido registrado.'
            )

            if (submitType === 'save') {
                navigate("/employee-cat/")
            } else {
                if (isEditMode) navigate("/employee-cat/add")
                else {
                    form.reset({
                        ...form.getValues(),
                        emergency_contacts: [emptyContact],
                        addresses: [emptyAddress]
                    });
                }
            }

        } catch (error: any) {
            const errorMessage = error?.data?.message || 'Error al procesar la solicitud.'
            showErrorAlert('Error', errorMessage)
        }
    }

    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Obteniendo información del empleado">
                <div className="flex justify-center items-center h-64 text-muted-foreground">Cargando...</div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout title={isEditMode ? "Editar Empleado" : "Crear Empleado"} description="Gestiona la información integral del empleado.">
            <div className="px-4 lg:px-6 pb-10">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <Card className="shadow-sm">
                            <CardHeader className="border-b border-border/50 pb-6">
                                <CardTitle>{isEditMode ? "Modificar Empleado" : "Nuevo Empleado"}</CardTitle>
                                <CardDescription>Completa la información en las diferentes pestañas. Los campos requeridos están marcados.</CardDescription>
                            </CardHeader>

                            <CardContent className="pt-1">
                                <Tabs defaultValue="general" className="w-full">
                                    <TabsList className="mb-6 flex flex-wrap gap-2 h-auto">
                                        <TabsTrigger value="general" className="px-4 py-2">General</TabsTrigger>
                                        <TabsTrigger value="medicos" className="px-4 py-2">Datos Médicos</TabsTrigger>
                                        <TabsTrigger value="emergencia" className="px-4 py-2">Contacto de Emergencia</TabsTrigger>
                                        <TabsTrigger value="direcciones" className="px-4 py-2">Direcciones del Empleado</TabsTrigger>
                                    </TabsList>

                                    {/* --- PESTAÑA: GENERAL --- */}
                                    <TabsContent value="general">
                                        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                                <FormInput control={form.control} name="first_name" label="Nombres" placeholder="EJ. JUAN PABLO" className="uppercase" required />
                                                <FormInput control={form.control} name="father_last_name" label="Apellido Paterno" placeholder="EJ. PÉREZ" className="uppercase" required />
                                                <FormInput control={form.control} name="mother_last_name" label="Apellido Materno" placeholder="EJ. LÓPEZ" className="uppercase" />

                                                <FormInput control={form.control} name="gender" label="Género" options={GENDER_OPTIONS} required />
                                                <FormInput control={form.control} name="department" label="Departamento" options={departmentOptions} required />
                                                <FormInput control={form.control} name="position" label="Puesto" options={positionOptions} required />
                                                <FormInput control={form.control} name="status" label="Estatus" options={statusOptions} required />

                                                <FormInput control={form.control} name="contract_type" label="Tipo de Contrato" options={CONTRACT_TYPE_OPTIONS} />
                                                <FormInput control={form.control} name="degree" label="Grado Académico" options={DEGREE_OPTIONS} />

                                                <FormInput control={form.control} name="rfc" label="RFC" placeholder="EJ. VECJ880326XXX" className="uppercase" />
                                                <FormInput control={form.control} name="curp" label="CURP" placeholder="EJ. VECJ880326HDFRXX0" className="uppercase" />
                                                <FormInput control={form.control} name="birth_date" label="Fecha de Nacimiento" type="date" />
                                                <FormInput control={form.control} name="email" label="Correo Electrónico" placeholder="EJ. CORREO@EMPRESA.COM" type="email" />
                                                <FormInput control={form.control} name="hire_date" label="Fecha de Alta" type="date" disabled />
                                                <FormInput control={form.control} name="termination_date" label="Fecha de Baja" type="date" />
                                            </div>
                                            <FormInput control={form.control} name="notes" label="Notas Generales" placeholder="EJ. OBSERVACIONES ADICIONALES SOBRE LA CONTRATACIÓN..." className="uppercase min-h-[100px]" isTextarea />
                                        </div>
                                    </TabsContent>

                                    {/* --- PESTAÑA: DATOS MÉDICOS --- */}
                                    <TabsContent value="medicos">
                                        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <FormInput control={form.control} name="medical_record.blood_type" label="Tipo de Sangre" options={BLOOD_TYPE_OPTIONS} />
                                                <FormInput control={form.control} name="medical_record.chronic_diseases" label="Enfermedades Crónicas" options={CHRONIC_DISEASE_OPTIONS} isTextarea />
                                            </div>
                                            <FormInput control={form.control} name="medical_record.allergies" label="Alergias" options={ALLERGY_OPTIONS} isTextarea />
                                            <FormInput control={form.control} name="medical_record.notes" label="Notas Médicas" placeholder="EJ. MEDICAMENTOS DE USO REGULAR O CONDICIONES ESPECÍFICAS..." className="uppercase" isTextarea />
                                        </div>
                                    </TabsContent>

                                    {/* --- PESTAÑA: CONTACTOS DE EMERGENCIA --- */}
                                    <TabsContent value="emergencia">
                                        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
                                            {contactFields.map((field, index) => (
                                                <div key={field.id} className="p-5 border border-border/60 rounded-xl bg-muted/10 shadow-sm transition-all hover:shadow-md space-y-5">

                                                    <div className="flex justify-between items-center border-b border-border/50 pb-3">
                                                        <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                                                            <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs">#{index + 1}</span>
                                                            Información del Contacto
                                                        </h4>
                                                        {contactFields.length > 1 && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-3"
                                                                onClick={() => removeContact(index)}
                                                            >
                                                                <Trash2 className="h-4 w-4 mr-1.5" />
                                                                <span className="hidden sm:inline">Eliminar Contacto</span>
                                                            </Button>
                                                        )}
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                                        <FormInput control={form.control} name={`emergency_contacts.${index}.name`} label="Nombre Completo" placeholder="EJ. MARÍA PÉREZ" className="uppercase" required />
                                                        <FormInput control={form.control} name={`emergency_contacts.${index}.relationship`} label="Parentesco" options={RELATIONSHIP_OPTIONS} required />
                                                        <FormInput control={form.control} name={`emergency_contacts.${index}.phone`} label="Teléfono" placeholder="EJ. 55 1234 5678" required />

                                                        <FormInput control={form.control} name={`emergency_contacts.${index}.second_phone`} label="Segundo Teléfono" placeholder="EJ. 55 8765 4321" />
                                                        <FormInput control={form.control} name={`emergency_contacts.${index}.email`} label="Correo Electrónico" placeholder="EJ. CONTACTO@CORREO.COM" type="email" />
                                                        <FormInput control={form.control} name={`emergency_contacts.${index}.address`} label="Dirección" placeholder="EJ. AV. INSURGENTES SUR 123" className="uppercase" />
                                                    </div>
                                                </div>
                                            ))}

                                            <Button type="button" variant="outline" onClick={() => appendContact(emptyContact)} className="w-full border-dashed bg-background py-6 text-muted-foreground hover:text-foreground">
                                                <Plus className="mr-2 h-5 w-5" /> Agregar Otro Contacto de Emergencia
                                            </Button>
                                        </div>
                                    </TabsContent>

                                    {/* --- PESTAÑA: DIRECCIONES --- */}
                                    <TabsContent value="direcciones">
                                        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
                                            {addressFields.map((field, index) => (
                                                <AddressCard
                                                    key={field.id}
                                                    control={form.control}
                                                    index={index}
                                                    removeAddress={removeAddress}
                                                    canRemove={addressFields.length > 1}
                                                    setValue={form.setValue} // Necesario para limpiar los selects
                                                />
                                            ))}

                                            <Button type="button" variant="outline" onClick={() => appendAddress(emptyAddress)} className="w-full border-dashed bg-background py-6 text-muted-foreground hover:text-foreground">
                                                <Plus className="mr-2 h-5 w-5" /> Agregar Otra Dirección
                                            </Button>
                                        </div>
                                    </TabsContent>

                                </Tabs>

                                {/* BOTONERA DE ACCIONES */}
                                <div className="flex flex-wrap items-center gap-3 pt-6 border-t mt-8">
                                    <Button
                                        type="submit"
                                        disabled={isSaving}
                                        onClick={() => setSubmitType('save')}
                                        className="uppercase px-8 bg-zinc-900 text-white hover:bg-zinc-800"
                                    >
                                        {isSaving && submitType === 'save'
                                            ? (isEditMode ? "ACTUALIZANDO..." : "GUARDANDO...")
                                            : <><Save className="w-4 h-4 mr-2" /> {isEditMode ? "ACTUALIZAR" : "GUARDAR"}</>
                                        }
                                    </Button>

                                    <Button
                                        type="submit"
                                        variant="outline"
                                        disabled={isSaving}
                                        onClick={() => setSubmitType('create_another')}
                                        className="uppercase px-6"
                                    >
                                        <PlusCircle className="w-4 h-4 mr-2" /> {isEditMode ? "ACTUALIZAR Y CREAR OTRO" : "GUARDAR Y OTRO"}
                                    </Button>

                                    <Button
                                        variant="ghost"
                                        type="button"
                                        onClick={() => navigate("/employees/")}
                                        className="uppercase px-6 ml-auto"
                                    >
                                        CANCELAR
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </Form>
            </div>
        </BaseLayout>
    )
}