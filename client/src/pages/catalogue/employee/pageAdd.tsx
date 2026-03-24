"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useFieldArray, useWatch } from "react-hook-form"
import { z } from "zod"
import { BaseLayout } from "@/components/layouts/base-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card"
import { FormInput } from "@/components/ui/input"
import { Form } from "@/components/ui/form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Save, PlusCircle, Trash2, Plus } from "lucide-react"
import { useState, useEffect, useRef } from "react"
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
import {
    GENDER_OPTIONS,
    RELATIONSHIP_OPTIONS,
    BLOOD_TYPE_OPTIONS,
    ALLERGY_OPTIONS,
    CHRONIC_DISEASE_OPTIONS,
    DEGREE_OPTIONS,
    CONTRACT_TYPE_OPTIONS
} from "@/utils/choices"

// -*- ESQUEMA DE VALIDACIÓN (LIMPIO PARA EVITAR ERRORES DE TS) -*-
const formSchema = z.object({
    first_name: z.string().min(1, "EL NOMBRE ES OBLIGATORIO").max(100, "MÁXIMO 100 CARACTERES"),
    father_last_name: z.string().min(1, "EL APELLIDO PATERNO ES OBLIGATORIO").max(100, "MÁXIMO 100 CARACTERES"),
    mother_last_name: z.string().max(100, "MÁXIMO 100 CARACTERES").nullish(),
    gender: z.string().min(1, "EL GÉNERO ES REQUERIDO"),
    contract_type: z.string().nullish(),
    degree: z.string().nullish(),
    rfc: z.string()
        .trim().toUpperCase().max(13, "MÁXIMO 13 CARACTERES")
        .refine((val) => !val || /^[A-ZÑ&]{4}\d{6}([A-Z0-9]{3})?$/.test(val), { message: "FORMATO DE RFC INVÁLIDO (10 O 13 CARACTERES)" }).nullish(),
    curp: z.string()
        .trim().toUpperCase().max(18, "MÁXIMO 18 CARACTERES")
        .refine((val) => !val || /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d$/.test(val), { message: "FORMATO DE CURP INVÁLIDO (18 CARACTERES)" }).nullish(),
    birth_date: z.string().nullish(),
    notes: z.string().max(500, "MÁXIMO 500 CARACTERES").nullish(),
    hire_date: z.string().nullish(),
    termination_date: z.string().nullish(),
    email: z.string()
        .max(100, "MÁXIMO 100 CARACTERES").email("CORREO INVÁLIDO").or(z.literal("")).nullish(),
    department: z.string().min(1, "EL DEPARTAMENTO ES REQUERIDO"),
    position: z.string().min(1, "EL PUESTO ES REQUERIDO"),
    status: z.string().min(1, "EL ESTATUS ES REQUERIDO"),

    medical_records: z.array(z.object({
        blood_type: z.string().nullish(),
        chronic_diseases: z.string().max(500, "MÁXIMO 500 CARACTERES").nullish(),
        allergies: z.string().max(500, "MÁXIMO 500 CARACTERES").nullish(),
        notes: z.string().max(500, "MÁXIMO 500 CARACTERES").nullish(),
    })).optional(),

    emergency_contacts: z.array(z.object({
        name: z.string().min(1, "NOMBRE REQUERIDO").max(100, "MÁXIMO 100 CARACTERES"),
        relationship: z.string().min(1, "PARENTESCO REQUERIDO"),
        phone: z.string().min(10, "TELÉFONO REQUERIDO").max(50, "MÁXIMO 50 CARACTERES"),
        second_phone: z.string().max(50, "MÁXIMO 50 CARACTERES").nullish(),
        email: z.string().max(100, "MÁXIMO 100 CARACTERES").nullish(),
        address: z.string().max(100, "MÁXIMO 100 CARACTERES").nullish(),
    })).nonempty("DEBE AGREGAR AL MENOS UN CONTACTO DE EMERGENCIA"),

    addresses: z.array(z.object({
        street: z.string().min(1, "CALLE REQUERIDA").max(100, "MÁXIMO 100 CARACTERES"),
        neighborhood: z.string().min(1, "COLONIA REQUERIDA").max(100, "MÁXIMO 100 CARACTERES"),
        exterior_number: z.string().min(1, "NÚMERO EXTERIOR REQUERIDO").max(50, "MÁXIMO 50 CARACTERES"),
        interior_number: z.string().max(50, "MÁXIMO 50 CARACTERES").nullish(),
        zip_code: z.string().min(4, "C.P. REQUERIDO").max(20, "MÁXIMO 20 CARACTERES"),
        city: z.string().min(1, "MUNICIPIO REQUERIDO").max(100, "MÁXIMO 100 CARACTERES"),
        state: z.string().min(1, "ESTADO REQUERIDO").max(100, "MÁXIMO 100 CARACTERES"),
        country: z.string().min(1, "PAÍS REQUERIDO").max(100, "MÁXIMO 100 CARACTERES"),
    })).nonempty("DEBE AGREGAR AL MENOS UNA DIRECCIÓN"),
})

type EmployeeFormValues = z.infer<typeof formSchema>

const emptyMedical = { blood_type: "", chronic_diseases: "", allergies: "", notes: "" };
const emptyContact = { name: "", relationship: "", phone: "", second_phone: "", email: "", address: "" };
const emptyAddress = { street: "", neighborhood: "", exterior_number: "", interior_number: "", zip_code: "", city: "", state: "", country: "" };

const AddressCard = ({ control, index, removeAddress, canRemove, setValue }: any) => {
    const countryId = useWatch({ control, name: `addresses.${index}.country` });
    const stateId = useWatch({ control, name: `addresses.${index}.state` });

    const prevCountryRef = useRef(countryId);
    const prevStateRef = useRef(stateId);

    const hasValidCountry = Boolean(countryId && countryId !== "");
    const hasValidState = Boolean(stateId && stateId !== "");

    const { data: countryOptions = [] } = useGetCountrySelectQuery({});
    const { data: stateOptions = [], isFetching: isLoadingStates } = useGetStateSelectQuery(
        { country__id: countryId }, { skip: !hasValidCountry }
    );
    const { data: cityOptions = [], isFetching: isLoadingCities } = useGetCitySelectQuery(
        { state__id: stateId }, { skip: !hasValidState }
    );

    useEffect(() => {
        if (prevCountryRef.current !== undefined && prevCountryRef.current !== "" && prevCountryRef.current !== countryId) {
            setValue(`addresses.${index}.state`, "");
            setValue(`addresses.${index}.city`, "");
        }
        prevCountryRef.current = countryId;
    }, [countryId, index, setValue]);

    useEffect(() => {
        if (prevStateRef.current !== undefined && prevStateRef.current !== "" && prevStateRef.current !== stateId) {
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
                    <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-3" onClick={() => removeAddress(index)}>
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

                <FormInput control={control} name={`addresses.${index}.country`} label="País" options={countryOptions} required />
                <div className="md:col-span-2">
                    <FormInput control={control} name={`addresses.${index}.state`} label="Estado" options={stateOptions} disabled={!hasValidCountry || isLoadingStates} required />
                </div>
                <div className="md:col-span-2">
                    <FormInput control={control} name={`addresses.${index}.city`} label="Municipio / Alcaldía" options={cityOptions} disabled={!hasValidState || isLoadingCities} required />
                </div>
            </div>
        </div>
    );
};

export default function EmployeeSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const [submitType, setSubmitType] = useState<'save' | 'create_another'>('save')
    const [activeTab, setActiveTab] = useState('general')

    const today = new Date().toISOString().split('T')[0];

    const form = useForm<EmployeeFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            first_name: "", father_last_name: "", mother_last_name: "", gender: "",
            contract_type: "", degree: "", rfc: "", curp: "", birth_date: "", notes: "",
            hire_date: today, termination_date: "", email: "", department: "", position: "", status: "",
            medical_records: [emptyMedical],
            emergency_contacts: [emptyContact],
            addresses: [emptyAddress]
        },
    })

    const { fields: medicalFields, append: appendMedical, remove: removeMedical } = useFieldArray({ control: form.control, name: "medical_records" })
    const { fields: contactFields, append: appendContact, remove: removeContact } = useFieldArray({ control: form.control, name: "emergency_contacts" })
    const { fields: addressFields, append: appendAddress, remove: removeAddress } = useFieldArray({ control: form.control, name: "addresses" })

    const { data: employeeDataResponse, isLoading: isFetching, refetch } = useGetEmployeeByIdQuery(id, { skip: !isEditMode, refetchOnMountOrArgChange: true })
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
                medical_records: data.medical_records?.length > 0 ? data.medical_records : [emptyMedical],
                emergency_contacts: data.emergency_contacts?.length > 0 ? data.emergency_contacts : [emptyContact],
                addresses: data.addresses?.length > 0 ? data.addresses.map((addr: any) => ({
                    ...addr,
                    country: addr.country?.value?.toString() || addr.country?.toString() || "",
                    state: addr.state?.value?.toString() || addr.state?.toString() || "",
                    city: addr.city?.value?.toString() || addr.city?.toString() || "",
                })) : [emptyAddress],
            });
        }
    }, [isEditMode, employeeDataResponse, form])

    async function onSubmit(data: EmployeeFormValues) {
        try {
            // Clonamos los datos para poder manipularlos antes de enviarlos
            const payload = JSON.parse(JSON.stringify(data));

            // MAGIA AQUÍ: Tomamos el tipo de sangre de la primera ficha (índice 0)
            // y se lo copiamos a absolutamente todas las fichas médicas que se vayan a mandar.
            if (payload.medical_records && payload.medical_records.length > 0) {
                const masterBloodType = payload.medical_records[0].blood_type || "";
                
                payload.medical_records = payload.medical_records.map((record: any) => ({
                    ...record,
                    blood_type: masterBloodType // Sobrescribimos el tipo de sangre con el original
                }));
            }

            if (isEditMode) {
                await putEmployee({ id, data: payload }).unwrap()
                await refetch() 
            } else {
                await postEmployee(payload).unwrap()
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
                        medical_records: [emptyMedical],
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

    const onError = (errors: any) => {
        const firstErrorKey = Object.keys(errors)[0];
        if (!firstErrorKey) return;
        if (firstErrorKey === "medical_records") setActiveTab("medicos");
        else if (firstErrorKey === "emergency_contacts") setActiveTab("emergencia");
        else if (firstErrorKey === "addresses") setActiveTab("direcciones");
        else setActiveTab("general");
    };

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
                    <form onSubmit={form.handleSubmit(onSubmit, onError)}>
                        <Card className="shadow-sm">
                            <CardHeader className="border-b border-border/50 pb-6">
                                <CardTitle>{isEditMode ? "Modificar Empleado" : "Nuevo Empleado"}</CardTitle>
                                <CardDescription>Completa la información en las diferentes pestañas. Los campos requeridos están marcados.</CardDescription>
                            </CardHeader>

                            <CardContent className="pt-1">
                                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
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
                                            {medicalFields.map((field, index) => (
                                                <div key={field.id} className="p-5 border border-border/60 rounded-xl bg-muted/10 shadow-sm transition-all hover:shadow-md space-y-5">
                                                    <div className="flex justify-between items-center border-b border-border/50 pb-3">
                                                        <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                                                            <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs">#{index + 1}</span>
                                                            Ficha Médica
                                                        </h4>
                                                        {medicalFields.length > 1 && (
                                                            <Button
                                                                type="button" variant="ghost" size="sm"
                                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-3"
                                                                onClick={() => removeMedical(index)}
                                                            >
                                                                <Trash2 className="h-4 w-4 mr-1.5" />
                                                                <span className="hidden sm:inline">Eliminar Ficha</span>
                                                            </Button>
                                                        )}
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        {/* SOLO SE MUESTRA EL CAMPO DE SANGRE SI ES EL REGISTRO 0 */}
                                                        {index === 0 && (
                                                            <FormInput control={form.control} name={`medical_records.${index}.blood_type`} label="Tipo de Sangre" options={BLOOD_TYPE_OPTIONS} />
                                                        )}
                                                        
                                                        {/* Si se oculta el tipo de sangre, Enfermedades Crónicas toma ambas columnas para verse bien */}
                                                        <div className={index === 0 ? "" : "md:col-span-2"}>
                                                            <FormInput control={form.control} name={`medical_records.${index}.chronic_diseases`} label="Enfermedades Crónicas" options={CHRONIC_DISEASE_OPTIONS} isTextarea />
                                                        </div>
                                                    </div>
                                                    <FormInput control={form.control} name={`medical_records.${index}.allergies`} label="Alergias" options={ALLERGY_OPTIONS} isTextarea />
                                                    <FormInput control={form.control} name={`medical_records.${index}.notes`} label="Notas Médicas" placeholder="EJ. MEDICAMENTOS DE USO REGULAR O CONDICIONES ESPECÍFICAS..." className="uppercase" isTextarea />
                                                </div>
                                            ))}

                                            <Button type="button" variant="outline" onClick={() => appendMedical(emptyMedical)} className="w-full border-dashed bg-background py-6 text-muted-foreground hover:text-foreground">
                                                <Plus className="mr-2 h-5 w-5" /> Agregar Otra Ficha Médica
                                            </Button>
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
                                                            <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-3" onClick={() => removeContact(index)}>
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
                                                <AddressCard key={field.id} control={form.control} index={index} removeAddress={removeAddress} canRemove={addressFields.length > 1} setValue={form.setValue} />
                                            ))}
                                            <Button type="button" variant="outline" onClick={() => appendAddress(emptyAddress)} className="w-full border-dashed bg-background py-6 text-muted-foreground hover:text-foreground">
                                                <Plus className="mr-2 h-5 w-5" /> Agregar Otra Dirección
                                            </Button>
                                        </div>
                                    </TabsContent>
                                </Tabs>

                                {/* BOTONERA DE ACCIONES */}
                                <div className="flex flex-wrap items-center gap-3 pt-6 border-t mt-8">
                                    <Button type="submit" disabled={isSaving} onClick={() => setSubmitType('save')} className="uppercase px-8 bg-zinc-900 text-white hover:bg-zinc-800">
                                        {isSaving && submitType === 'save' ? (isEditMode ? "ACTUALIZANDO..." : "GUARDANDO...") : <><Save className="w-4 h-4 mr-2" /> {isEditMode ? "ACTUALIZAR" : "GUARDAR"}</>}
                                    </Button>
                                    <Button type="submit" variant="outline" disabled={isSaving} onClick={() => setSubmitType('create_another')} className="uppercase px-6">
                                        <PlusCircle className="w-4 h-4 mr-2" /> {isEditMode ? "ACTUALIZAR Y CREAR OTRO" : "GUARDAR Y OTRO"}
                                    </Button>
                                    <Button variant="ghost" type="button" onClick={() => navigate("/employee-cat/")} className="uppercase px-6 ml-auto">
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