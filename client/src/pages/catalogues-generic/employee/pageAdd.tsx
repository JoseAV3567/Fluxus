"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useFieldArray } from "react-hook-form"
import { z } from "zod"
import { BaseLayout } from "@/components/layouts/base-layout"
import { Card, CardContent, CardHeader, CardDescription, CardTitle } from "@/components/ui/card"
import { Form } from "@/components/ui/form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useSelector } from "react-redux"
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"

// -*- MODAL Y BOTONERA -*-
import { SecurityAuthModal, type AuthFormValues } from "@/components/modals/security-auth-modal"
import { FormActionButtons } from "@/components/form-action-buttons"
import { selectCurrentUser } from "@/app/states/auth"

// -*- COMPONENTES HIJOS (TABS) -*-
import { GeneralTab } from "@/pages/catalogues-generic/employee/components/tabs/generalTab"
import { MedicalTab } from "@/pages/catalogues-generic/employee/components/tabs/medicalTab"
import { EmergencyTab } from "@/pages/catalogues-generic/employee/components/tabs/emergencyTab"
import { AddressesTab } from "@/pages/catalogues-generic/employee/components/tabs/addressesTab"

// -*- ENDPOINTS Y SERVICIOS -*-
import {
    usePostEmployeeMutation,
    usePutEmployeeMutation,
    useGetEmployeeByIdQuery,
    useGetDepartmentSelectQuery,
    useGetPositionSelectQuery,
} from '@/services/roster.services'
import { useGetStatusSelectQuery } from '@/services/base.services'
import { useGetDirectManagerSelectQuery } from '@/services/employee.services'

// -*- ESQUEMA DE VALIDACIÓN DEL EMPLEADO -*-
const formSchema = z.object({
    direct_manager: z.string().optional().nullable(),
    first_name: z.string().min(1, "EL NOMBRE ES OBLIGATORIO").max(100, "MÁXIMO 100 CARACTERES"),
    father_last_name: z.string().min(1, "EL APELLIDO PATERNO ES OBLIGATORIO").max(100, "MÁXIMO 100 CARACTERES"),
    mother_last_name: z.string().min(1, "EL APELLIDO MATERNO ES OBLIGATORIO").max(100, "MÁXIMO 100 CARACTERES"),
    gender: z.string().min(1, "EL GÉNERO ES REQUERIDO"),
    contract_type: z.string().min(1, "EL TIPO DE CONTRATO ES REQUERIDO"),
    degree: z.string().min(1, "EL GRADO ACADÉMICO ES REQUERIDO"),
    rfc: z.string()
        .trim().toUpperCase().min(10, "EL RFC ES OBLIGATORIO").max(13, "MÁXIMO 13 CARACTERES")
        .refine((val) => /^[A-ZÑ&]{4}\d{6}([A-Z0-9]{3})?$/.test(val), { message: "FORMATO DE RFC INVÁLIDO" }),
    curp: z.string()
        .trim().toUpperCase().length(18, "LA CURP DEBE TENER 18 CARACTERES EXACTOS")
        .refine((val) => /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d$/.test(val), { message: "FORMATO DE CURP INVÁLIDO" }),
    birth_date: z.string().min(1, "LA FECHA DE NACIMIENTO ES OBLIGATORIA"),
    notes: z.string().max(500, "MÁXIMO 500 CARACTERES").nullish(),
    hire_date: z.string().min(1, "LA FECHA DE ALTA ES OBLIGATORIA"),
    termination_date: z.string().nullish(),
    email: z.string().min(1, "EL CORREO ELECTRÓNICO ES OBLIGATORIO").max(100, "MÁXIMO 100 CARACTERES").email("FORMATO DE CORREO INVÁLIDO"),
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
        phone: z.string().min(10, "TELÉFONO REQUERIDO").max(10, "MÁXIMO 10 CARACTERES"),
        second_phone: z.string().max(10, "MÁXIMO 10 CARACTERES").nullish(),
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

export default function EmployeeSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "SISTEMA";

    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<EmployeeFormValues | null>(null);
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')
    const [activeTab, setActiveTab] = useState('general')

    const today = new Date().toISOString().split('T')[0];

    const form = useForm<EmployeeFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            direct_manager: "",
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
    const { data: managerOptions = [] } = useGetDirectManagerSelectQuery({})

    const isSaving = isCreating || isUpdating

    useEffect(() => {
        if (isEditMode && employeeDataResponse) {
            const data = employeeDataResponse;
            form.reset({
                ...data,
                direct_manager: data.direct_manager?.value?.toString() || data.direct_manager?.toString() || "",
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

    function handlePreSubmit(data: EmployeeFormValues) {
        setPendingFormData(data);
        setIsAuthModalOpen(true);
    }

    async function handleEmployeeSave(authData: AuthFormValues) {
        if (!pendingFormData) return;

        setIsAuthModalOpen(false);

        try {
            const payload = JSON.parse(JSON.stringify(pendingFormData));

            // Inyectamos datos de auditoría
            payload.audit_change_reason = authData.reason;
            payload.audit_notes = authData.notes;
            payload.audit_user = currentUserName;

            // Limpieza de jefe directo
            if (!payload.direct_manager || payload.direct_manager.trim() === "") {
                payload.direct_manager = null;
            }

            if (!payload.hire_date) payload.hire_date = today;

            if (payload.medical_records && payload.medical_records.length > 0) {
                const masterBloodType = payload.medical_records[0].blood_type || "";
                payload.medical_records = payload.medical_records.map((record: any) => ({
                    ...record,
                    blood_type: masterBloodType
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
                isEditMode ? 'Empleado actualizado correctamente.' : 'Empleado registrado en el catálogo.'
            )

            if (submitType === 'save') {
                navigate("/employee-cat/")
            } else if (submitType === 'create_another') {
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
            const errorMessage = error?.data?.details || error?.data?.message || 'Error al procesar el empleado.';
            showErrorAlert('No se pudo guardar', errorMessage);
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
                    <form onSubmit={form.handleSubmit(handlePreSubmit, onError)}>
                        <Card className="shadow-sm">
                            <CardHeader className="border-b border-border/50 pb-6">
                                <CardTitle>{isEditMode ? "Modificar Empleado" : "Nuevo Empleado"}</CardTitle>
                                <CardDescription>Completa la información en las diferentes pestañas.</CardDescription>
                            </CardHeader>

                            <CardContent className="pt-1">
                                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                    <TabsList className="mb-6 flex flex-wrap gap-2 h-auto">
                                        <TabsTrigger value="general" className="px-4 py-2">General</TabsTrigger>
                                        <TabsTrigger value="medicos" className="px-4 py-2">Datos Médicos</TabsTrigger>
                                        <TabsTrigger value="emergencia" className="px-4 py-2">Contacto de Emergencia</TabsTrigger>
                                        <TabsTrigger value="direcciones" className="px-4 py-2">Direcciones</TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="general">
                                        <GeneralTab
                                            control={form.control}
                                            departmentOptions={departmentOptions}
                                            positionOptions={positionOptions}
                                            statusOptions={statusOptions}
                                            managerOptions={managerOptions}
                                        />
                                    </TabsContent>

                                    <TabsContent value="medicos">
                                        <MedicalTab control={form.control}
                                            fields={medicalFields}
                                            append={appendMedical}
                                            remove={removeMedical}
                                            emptyMedical={emptyMedical} />
                                    </TabsContent>

                                    <TabsContent value="emergencia">
                                        <EmergencyTab
                                            control={form.control}
                                            fields={contactFields}
                                            append={appendContact}
                                            remove={removeContact}
                                            emptyContact={emptyContact} />
                                    </TabsContent>

                                    <TabsContent value="direcciones">
                                        <AddressesTab
                                            control={form.control}
                                            fields={addressFields}
                                            append={appendAddress}
                                            remove={removeAddress}
                                            setValue={form.setValue}
                                            emptyAddress={emptyAddress} />
                                    </TabsContent>
                                </Tabs>

                                <div className="pt-6 border-t mt-8">
                                    <FormActionButtons
                                        isEditMode={isEditMode}
                                        isSaving={isSaving}
                                        submitType={submitType}
                                        setSubmitType={setSubmitType} onCancel={() => navigate("/employee-cat/")}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </Form>

                <SecurityAuthModal
                    isOpen={isAuthModalOpen}
                    onClose={() => setIsAuthModalOpen(false)}
                    onSuccess={handleEmployeeSave}
                    isParentLoading={isSaving}
                    actionText={isEditMode ? "actualizar la información del empleado" : "agregar un nuevo empleado"}
                />
            </div>
        </BaseLayout>
    )
}