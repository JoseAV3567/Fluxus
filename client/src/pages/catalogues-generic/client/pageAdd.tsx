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
import { GeneralTab } from "./components/tabs/general-tab"
import { FinancialTab } from "./components/tabs/ financial-tab"
import { ContactsTab } from "./components/tabs/contacts-tab"
import { AddressesTab } from "./components/tabs/addresses-tab"

// -*- ENDPOINTS Y SERVICIOS -*-
import {
    usePostClientMutation,
    usePutClientMutation,
    useGetClientByIdQuery,
} from '@/services/client.services'
import { useGetStatusSelectQuery } from '@/services/base.services'
const CLIENT_REASON_OPTIONS = [
    { value: "CREACIÓN DE CLIENTE", label: "CREACIÓN DE CLIENTE" },
    { value: "ACTUALIZACIÓN DE CLIENTE", label: "ACTUALIZACIÓN DE CLIENTE" },
    { value: "CAMBIO DE ESTATUS", label: "CAMBIO DE ESTATUS" },
    { value: "CORRECCIÓN DE DATOS", label: "CORRECCIÓN DE DATOS" }
];
// -*- ESQUEMA DE VALIDACIÓN DEL CLIENTE -*-
const formSchema = z.object({
    name: z.string().min(1, "EL NOMBRE ES OBLIGATORIO").max(255, "MÁXIMO 255 CARACTERES"),
    status: z.string().min(1, "EL ESTATUS ES REQUERIDO"),
    phone: z.string().max(50, "MÁXIMO 50 CARACTERES").optional().or(z.literal("")),
    email: z.string().email("FORMATO DE CORREO INVÁLIDO").optional().or(z.literal("")),
    category: z.string().max(100, "MÁXIMO 100 CARACTERES").optional().or(z.literal("")),
    notes: z.string().optional().or(z.literal("")),

    // SE ACTUALIZÓ EL NOMBRE A financial_info PARA COINCIDIR CON EL BACKEND
    financial_info: z.object({
        account_number: z.string().min(1, "NÚMERO DE CUENTA REQUERIDO").max(100),
        currency_type: z.string().min(1, "TIPO DE MONEDA REQUERIDO").max(50),
        credit_limit: z.coerce.number().min(0, "EL LÍMITE DEBE SER MAYOR O IGUAL A 0"),
        rfc: z.string().trim().toUpperCase().min(1, "EL RFC ES OBLIGATORIO").max(20),
    }).optional(),

    clientcontact_set: z.array(z.object({
        name: z.string().min(1, "NOMBRE REQUERIDO").max(255),
        position: z.string().max(150).optional().or(z.literal("")),
        phone: z.string().max(50).optional().or(z.literal("")),
        title: z.string().max(50).optional().or(z.literal("")),
        treatment: z.string().max(50).optional().or(z.literal("")),
        email: z.string().email("CORREO INVÁLIDO").optional().or(z.literal("")),
    })).optional(),

    clientaddress_set: z.array(z.object({
        street: z.string().min(1, "CALLE REQUERIDA").max(255),
        neighborhood: z.string().min(1, "COLONIA REQUERIDA").max(255),
        delegation: z.string().max(255).optional().or(z.literal("")),
        address_type: z.string().min(1, "TIPO DE DIRECCIÓN REQUERIDO").max(100),
        exterior_number: z.string().min(1, "NÚMERO EXTERIOR REQUERIDO").max(50),
        interior_number: z.string().max(50).optional().or(z.literal("")),
        zip_code: z.string().min(4, "C.P. REQUERIDO").max(20),
        city: z.string().min(1, "CIUDAD/MUNICIPIO REQUERIDO"),
        state: z.string().min(1, "ESTADO REQUERIDO"),
        country: z.string().min(1, "PAÍS REQUERIDO"),
    })).nonempty("DEBE AGREGAR AL MENOS UNA DIRECCIÓN"),
})

type ClientFormValues = z.infer<typeof formSchema>

const emptyFinancial = { account_number: "", currency_type: "", credit_limit: 0, rfc: "" };
const emptyContact = { name: "", position: "", phone: "", title: "", treatment: "", email: "" };
const emptyAddress = { street: "", neighborhood: "", delegation: "", address_type: "", exterior_number: "", interior_number: "", zip_code: "", city: "", state: "", country: "" };

export default function ClientSettingsPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "SISTEMA";

    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<ClientFormValues | null>(null);
    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')
    const [activeTab, setActiveTab] = useState('general')

    const form = useForm<ClientFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "", status: "", phone: "", email: "", category: "", notes: "",
            financial_info: emptyFinancial,
            clientcontact_set: [emptyContact],
            clientaddress_set: [emptyAddress]
        },
    })

    const { fields: contactFields, append: appendContact, remove: removeContact } = useFieldArray({ control: form.control, name: "clientcontact_set" })
    const { fields: addressFields, append: appendAddress, remove: removeAddress } = useFieldArray({ control: form.control, name: "clientaddress_set" })

    const { data: clientDataResponse, isLoading: isFetching, refetch } = useGetClientByIdQuery(id, { skip: !isEditMode, refetchOnMountOrArgChange: true })
    const [postClient, { isLoading: isCreating }] = usePostClientMutation()
    const [putClient, { isLoading: isUpdating }] = usePutClientMutation()

    const { data: statusOptions = [] } = useGetStatusSelectQuery({})

    const isSaving = isCreating || isUpdating

    console.log(clientDataResponse?.financial_info)

    useEffect(() => {
        if (isEditMode && clientDataResponse) {
            const data = clientDataResponse;

            form.reset({
                ...data,
                status: data.status?.toString() || "",

                // El backend devolverá financial_info si lo configuraste en el Serializer
                financial_info: data.financial_info ? data.financial_info : emptyFinancial,

                clientcontact_set: (data.clientcontact_set && data.clientcontact_set.length > 0)
                    ? data.clientcontact_set
                    : [emptyContact],

                clientaddress_set: (data.clientaddress_set && data.clientaddress_set.length > 0)
                    ? data.clientaddress_set.map((addr: any) => ({
                        ...addr,
                        country: addr.country?.toString() || "",
                        state: addr.state?.toString() || "",
                        city: addr.city?.toString() || "",
                    }))
                    : [emptyAddress],
            });
        }
    }, [isEditMode, clientDataResponse, form])

    function handlePreSubmit(data: ClientFormValues) {
        setPendingFormData(data);
        setIsAuthModalOpen(true);
    }

    async function handleClientSave(authData: AuthFormValues) {
        if (!pendingFormData) return;
        setIsAuthModalOpen(false);

        try {
            const payload = JSON.parse(JSON.stringify(pendingFormData));

            payload.audit_change_reason = authData.reason;
            payload.audit_notes = authData.notes;
            payload.audit_user = currentUserName;

            if (isEditMode) {
                await putClient({ id, data: payload }).unwrap()
                await refetch()
            } else {
                await postClient(payload).unwrap()
            }

            await showSuccessAlert(
                '¡Proceso completado!',
                isEditMode ? 'Cliente actualizado correctamente.' : 'Cliente registrado en el catálogo.'
            )

            if (submitType === 'save') {
                navigate("/clients/")
            } else if (submitType === 'create_another') {
                if (isEditMode) navigate("/clients/add")
                else {
                    form.reset({
                        ...form.getValues(),
                        financial_info: emptyFinancial,
                        clientcontact_set: [emptyContact],
                        clientaddress_set: [emptyAddress]
                    });
                }
            }
        } catch (error: any) {
            const errorMessage = error?.data?.details || error?.data?.message || 'Error al procesar el cliente.';
            showErrorAlert('No se pudo guardar', errorMessage);
        }
    }

    const onError = (errors: any) => {
        const firstErrorKey = Object.keys(errors)[0];
        if (!firstErrorKey) return;
        if (firstErrorKey === "financial_info") setActiveTab("financiera");
        else if (firstErrorKey === "clientcontact_set") setActiveTab("contactos");
        else if (firstErrorKey === "clientaddress_set") setActiveTab("direcciones");
        else setActiveTab("general");
    };

    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Obteniendo información del cliente">
                <div className="flex justify-center items-center h-64 text-muted-foreground">Cargando...</div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout title={isEditMode ? "Editar Cliente" : "Crear Cliente"} description="Gestiona la información integral del cliente y sus sucursales.">
            <div className="px-4 lg:px-6 pb-10">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handlePreSubmit, onError)}>
                        <Card className="shadow-sm">
                            <CardHeader className="border-b border-border/50 pb-6">
                                <CardTitle>{isEditMode ? "Modificar Cliente" : "Nuevo Cliente"}</CardTitle>
                                <CardDescription>Completa la información en las diferentes pestañas.</CardDescription>
                            </CardHeader>

                            <CardContent className="pt-1">
                                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                    <TabsList className="mb-6 flex flex-wrap gap-2 h-auto">
                                        <TabsTrigger value="general" className="px-4 py-2">General</TabsTrigger>
                                        <TabsTrigger value="financiera" className="px-4 py-2">Info. Financiera</TabsTrigger>
                                        <TabsTrigger value="contactos" className="px-4 py-2">Contactos</TabsTrigger>
                                        <TabsTrigger value="direcciones" className="px-4 py-2">Direcciones</TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="general">
                                        <GeneralTab
                                            control={form.control}
                                            statusOptions={statusOptions}
                                        />
                                    </TabsContent>

                                    <TabsContent value="financiera">
                                        <FinancialTab control={form.control} />
                                    </TabsContent>

                                    <TabsContent value="contactos">
                                        <ContactsTab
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

                                <div className="">
                                    <FormActionButtons
                                        isEditMode={isEditMode}
                                        isSaving={isSaving}
                                        submitType={submitType}
                                        setSubmitType={setSubmitType} onCancel={() => navigate("/clients-cat/")}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </Form>

                <SecurityAuthModal
                    isOpen={isAuthModalOpen}
                    onClose={() => setIsAuthModalOpen(false)}
                    onSuccess={handleClientSave}
                    isParentLoading={isSaving}
                    reasonOptions={CLIENT_REASON_OPTIONS}
                    actionText={isEditMode ? "actualizar la información del cliente" : "agregar un nuevo cliente"}
                />
            </div>
        </BaseLayout>
    )
}