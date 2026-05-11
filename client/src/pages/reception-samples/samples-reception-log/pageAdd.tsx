"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useFieldArray } from "react-hook-form"
import { z } from "zod"
import { BaseLayout } from "@/components/layouts/base-layout"
import { Card, CardContent } from "@/components/ui/card"
import { FormInput } from "@/components/ui/input"
import { Form } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { showSuccessAlert, showErrorAlert } from "@/components/ui/alerts"
import { ClipboardList, Mail, Trash2, Layers, CheckSquare, Thermometer, PenLine, Plus, Pill } from "lucide-react"

import { FormActionButtons } from "@/components/form-action-buttons"
import { SecurityAuthModal } from "@/components/modals/security-auth-modal"
import type { AuthFormValues } from "@/components/modals/security-auth-modal"
import { selectCurrentUser } from "@/app/states/auth"
import { useSelector } from "react-redux"

import {
    usePostSampleReceptionMutation,
    usePutSampleReceptionMutation,
    useGetSampleReceptionByIdQuery,
    useGetPharmaceuticalFormsSelectQuery,
    useGetGenericNamesSelectQuery
} from '@/services/sample-reception.services'

import { useGetClientSelectQuery } from '@/services/client.services'

// ==========================================
// OPCIONES Y CONSTANTES
// ==========================================
const DOSE_UNIT_OPTIONS = [
    { value: "mg", label: "mg (Miligramos)" },
    { value: "g", label: "g (Gramos)" },
    { value: "mcg", label: "mcg (Microgramos)" },
    { value: "ml", label: "ml (Mililitros)" },
    { value: "l", label: "L (Litros)" },
    { value: "ui", label: "UI (Unidades Int.)" },
    { value: "%", label: "% (Porcentaje)" },
];

const QUANTITY_UNIT_OPTIONS = [
    { value: "pieza", label: "Pieza(s)" },
    { value: "caja", label: "Caja(s)" },
    { value: "frasco", label: "Frasco(s)" },
    { value: "ampolleta", label: "Ampolleta(s)" },
    { value: "tubo", label: "Tubo(s)" },
    { value: "sobre", label: "Sobre(s)" },
    { value: "vial", label: "Vial(es)" },
    { value: "kg", label: "Kilogramo(s)" },
    { value: "l", label: "Litro(s)" },
];

const TYPE_PERSONAL_UNIT_OPTIONS = [
    { value: "user", label: "Personal Interno (Usuario)" },
    { value: "client", label: "Externo (Cliente)" },
    { value: "courier", label: "Personal de Mensajería" },
];

const RECEPTION_REASON_OPTIONS = [
    { value: "CREACIÓN DE REGISTRO DE RECEPCIÓN", label: "CREACIÓN DE REGISTRO DE RECEPCIÓN" },
    { value: "ACTUALIZACIÓN DE REGISTRO", label: "ACTUALIZACIÓN DE REGISTRO" },
    { value: "CORRECCIÓN DE DATOS", label: "CORRECCIÓN DE DATOS" }
];

const formSchema = z.object({
    client: z.any().refine(val => !!val, "El Cliente es obligatorio."),
    analysis_request: z.boolean().default(false),

    sample_groups: z.array(z.object({
        generic_name: z.string().min(1, "Requerido."),
        pharmaceutical_form: z.string().min(1, "Requerido."),
        dose_value: z.string().min(1, "Requerido."),
        dose_unit: z.string().min(1, "Requerido."),

        batches: z.array(z.object({
            batch: z.string().min(1, "Requerido."),
            quantity: z.coerce.number().min(0.01, "Mayor a 0"),
            unit: z.string().min(1, "Requerido."),
            notes: z.string().min(1, "Requerido."),
        })).min(1, "Añade al menos un lote."),
    })).min(1, "Debe agregar al menos un producto."),

    folio: z.string().min(1, "Obligatorio."),
    reception_datetime: z.string().min(1, "Obligatorio."),
    temperature_1: z.coerce.number().nullable().optional(),
    temperature_2: z.coerce.number().nullable().optional(),
    temperature_3: z.coerce.number().nullable().optional(),
    delivering_user: z.string().min(1, "Obligatorio."),
    notes: z.string().optional().nullable(),

    receiving_type: z.enum(["user", "client", "courier"]),
    receiving_user: z.string().optional().nullable(),
    receiving_client: z.any().optional().nullable(),
    receiving_courier: z.string().optional().nullable(),

    send_email: z.boolean().default(false).optional(),
    email_subject: z.string().optional().nullable(),
    email_body: z.string().optional().nullable(),
}).superRefine((data, ctx) => {
    if (data.receiving_type === 'user' && !data.receiving_user) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Requerido", path: ["receiving_user"] });
    if (data.receiving_type === 'client' && !data.receiving_client) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Requerido", path: ["receiving_client"] });
    if (data.receiving_type === 'courier' && !data.receiving_courier) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Requerido", path: ["receiving_courier"] });
    if (data.send_email) {
        if (!data.email_subject?.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Requerido", path: ["email_subject"] });
        if (!data.email_body?.trim()) ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Requerido", path: ["email_body"] });
    }
});

type SampleReceptionFormValues = z.infer<typeof formSchema>

const emptyBatch = { batch: "", quantity: 0, unit: "pieza", notes: "" };
const emptySampleGroup = { generic_name: "", pharmaceutical_form: "", dose_value: "", dose_unit: "mg", batches: [emptyBatch] };

const parseDose = (fullDose: string) => {
    if (!fullDose) return { value: "", unit: "mg" };
    const parts = fullDose.trim().split(" ");
    if (parts.length > 1) {
        const unit = parts.pop() || "mg";
        return { value: parts.join(" "), unit };
    }
    return { value: fullDose, unit: "mg" };
}

const SampleGroupCard = ({ form, groupIndex, removeGroup, isOnlyGroup, genericNameOptions, isLoadingGenericNames, onSearchChange, pharmaceuticalFormOptions }: any) => {
    const { fields: batchFields, append: appendBatch, remove: removeBatch } = useFieldArray({
        control: form.control,
        name: `sample_groups.${groupIndex}.batches`
    });

    return (
        <div className="border border-border/80 rounded-xl bg-white dark:bg-zinc-950 shadow-sm overflow-visible transition-all">
            <div className="bg-slate-50 dark:bg-zinc-900 border-b border-border/60 px-4 py-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 rounded-t-xl">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 p-1.5 rounded-md shrink-0">
                        <Pill className="w-4 h-4" />
                    </div>
                    <h4 className="font-semibold text-sm text-foreground">Producto Base #{groupIndex + 1}</h4>
                </div>
                {!isOnlyGroup && (
                    <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 w-full sm:w-auto h-8" onClick={() => removeGroup(groupIndex)}>
                        <Trash2 className="h-4 w-4 mr-2" /> Eliminar Producto
                    </Button>
                )}
            </div>

            <div className="p-4 sm:p-5 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5">
                    <div className="md:col-span-12 lg:col-span-4 min-w-0">
                        <FormInput
                            control={form.control}
                            name={`sample_groups.${groupIndex}.generic_name`}
                            label="Nombre Genérico / Principio Activo"
                            placeholder={isLoadingGenericNames ? "Cargando..." : "Selecciona una opción"}
                            options={genericNameOptions}
                            onSearchChange={onSearchChange}
                            required
                        />
                    </div>

                    <div className="md:col-span-5 lg:col-span-3 min-w-0">
                        <FormInput
                            control={form.control}
                            name={`sample_groups.${groupIndex}.pharmaceutical_form`}
                            label="Forma Farmacéutica"
                            placeholder="Ej. Tableta"
                            options={pharmaceuticalFormOptions}
                            onSearchChange={onSearchChange}
                            required />
                    </div>
                    <div className="md:col-span-3 lg:col-span-2 min-w-0">
                        <FormInput control={form.control} name={`sample_groups.${groupIndex}.dose_value`} label="Dosis" placeholder="Ej. 500" required />
                    </div>
                    <div className="md:col-span-4 lg:col-span-3 min-w-0">
                        <FormInput control={form.control} name={`sample_groups.${groupIndex}.dose_unit`} label="Unidad" options={DOSE_UNIT_OPTIONS} required />
                    </div>
                </div>

                <div className="bg-muted/30 dark:bg-muted/10 rounded-lg p-3 sm:p-4 border border-border/40">
                    <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5" /> Lotes vinculados
                    </h5>

                    <div className="space-y-4">
                        {batchFields.map((batch, batchIndex) => (
                            <div
                                key={batch.id}
                                className="relative grid grid-cols-1 md:grid-cols-12 gap-4 items-end bg-white dark:bg-zinc-950 p-4 lg:p-0 lg:bg-transparent lg:dark:bg-transparent rounded-lg border lg:border-none shadow-sm lg:shadow-none"
                            >
                                <div className="md:col-span-12 lg:col-span-3 min-w-0">
                                    <FormInput control={form.control} name={`sample_groups.${groupIndex}.batches.${batchIndex}.batch`} label="Número de Lote" placeholder="Ej. L-123" required />
                                </div>
                                <div className="md:col-span-4 lg:col-span-2 min-w-0">
                                    <FormInput control={form.control} name={`sample_groups.${groupIndex}.batches.${batchIndex}.quantity`} label="Cantidad" type="number" required />
                                </div>
                                <div className="md:col-span-4 lg:col-span-3 min-w-0">
                                    <FormInput control={form.control} name={`sample_groups.${groupIndex}.batches.${batchIndex}.unit`} label="Tipo de Unidad" options={QUANTITY_UNIT_OPTIONS} required />
                                </div>
                                <div className="md:col-span-4 lg:col-span-3 min-w-0">
                                    <FormInput control={form.control} name={`sample_groups.${groupIndex}.batches.${batchIndex}.notes`} label="Características / Notas" placeholder="Ej. Empaque..." required />
                                </div>

                                {batchFields.length > 1 && (
                                    <div className="md:col-span-12 lg:col-span-1 flex justify-end lg:justify-center w-full lg:mb-[2px]">
                                        <Button type="button" variant="outline" size="sm" className="w-full lg:w-auto border-destructive/30 text-destructive hover:bg-destructive/10" onClick={() => removeBatch(batchIndex)}>
                                            <Trash2 className="h-4 w-4 lg:mr-0 mr-2" />
                                            <span className="lg:hidden">Quitar Lote</span>
                                        </Button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <Button type="button" variant="ghost" size="sm" className="mt-4 w-full sm:w-auto text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20" onClick={() => appendBatch(emptyBatch)}>
                        <Plus className="h-4 w-4 mr-1" /> Agregar otro lote
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default function SampleReceptionRegistrationPage() {
    const navigate = useNavigate()
    const { id } = useParams()
    const isEditMode = Boolean(id)

    const currentUser = useSelector(selectCurrentUser);
    const currentUserName = currentUser?.username || "Usuario Actual";

    const [submitType, setSubmitType] = useState<'save' | 'create_another' | 'continue_editing'>('save')
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [pendingFormData, setPendingFormData] = useState<SampleReceptionFormValues | null>(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const form = useForm<SampleReceptionFormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            client: "",
            analysis_request: false,
            sample_groups: [emptySampleGroup],
            folio: "",
            reception_datetime: new Date().toISOString().slice(0, 16),
            temperature_1: null,
            temperature_2: null,
            temperature_3: null,
            delivering_user: "",
            notes: "",
            receiving_type: "user",
            receiving_user: currentUserName, 
            receiving_client: "",
            receiving_courier: "",
            send_email: false,
            email_subject: "Confirmación de Recepción",
            email_body: "Estimado cliente,\n\nConfirmamos la recepción de sus muestras.\n\nSaludos.",
        },
    })

    const { fields: groupFields, append: appendGroup, remove: removeGroup } = useFieldArray({
        control: form.control,
        name: "sample_groups"
    });

    const { data: clientOptions, isLoading: isLoadingClients } = useGetClientSelectQuery();
    const { data: pharmaceuticalFormOptions, } = useGetPharmaceuticalFormsSelectQuery();

    // Limitado a 20 registros iniciales como solicitaste
    const { data: genericNameOptions, isLoading: isLoadingGenericNames } = useGetGenericNamesSelectQuery({
        search: debouncedSearch,
        limit: 20,
        ordering: '-id'
    });

    // Desestructuramos data asignándolo a sampleDataResponse para usarlo directamente sin el .data extra
    const { data: sampleDataResponse, isLoading: isFetching } = useGetSampleReceptionByIdQuery(id, { skip: !isEditMode })
    const [postSampleReception, { isLoading: isCreating }] = usePostSampleReceptionMutation()
    const [putSampleReception, { isLoading: isUpdating }] = usePutSampleReceptionMutation()

    const isSaving = isCreating || isUpdating

    // ==========================================
    // LÓGICA DE AUTO-COMPLETADO (EDIT MODE)
    // ==========================================
    useEffect(() => {
        if (isEditMode && sampleDataResponse) {
            let initialGroups: any[] = [];

            // Agrupamos las muestras que vienen planas desde el backend
            if (sampleDataResponse.samples && sampleDataResponse.samples.length > 0) {
                const grouped: Record<string, any> = {};

                sampleDataResponse.samples.forEach((s: any) => {
                    const key = `${s.generic_name}|${s.pharmaceutical_form}|${s.dose}`;
                    if (!grouped[key]) {
                        const parsedDose = parseDose(s.dose);
                        grouped[key] = {
                            generic_name: s.generic_name ? String(s.generic_name) : "",
                            pharmaceutical_form: s.pharmaceutical_form || "",
                            dose_value: parsedDose.value,
                            dose_unit: parsedDose.unit,
                            batches: []
                        };
                    }
                    grouped[key].batches.push({
                        quantity: s.quantity || 0,
                        unit: s.unit || "pieza",
                        batch: s.batch || "",
                        notes: s.notes || "",
                    });
                });
                initialGroups = Object.values(grouped);
            } else {
                initialGroups = [emptySampleGroup];
            }

            let rType: "user" | "client" | "courier" = "user";
            if (sampleDataResponse.receiving_client) rType = "client";
            else if (sampleDataResponse.receiving_courier) rType = "courier";

            // Autocompletamos el formulario
            form.reset({
                client: sampleDataResponse.client ? String(sampleDataResponse.client) : "",
                analysis_request: sampleDataResponse.analysis_request || false,
                sample_groups: initialGroups,
                folio: sampleDataResponse.folio || "",
                reception_datetime: sampleDataResponse.reception_datetime 
                    ? new Date(sampleDataResponse.reception_datetime).toISOString().slice(0, 16) 
                    : new Date().toISOString().slice(0, 16),
                temperature_1: sampleDataResponse.temperature_1 ?? null,
                temperature_2: sampleDataResponse.temperature_2 ?? null,
                temperature_3: sampleDataResponse.temperature_3 ?? null,
                delivering_user: sampleDataResponse.delivering_user || "",
                notes: sampleDataResponse.notes || "",
                receiving_type: rType,
                receiving_user: sampleDataResponse.receiving_user || currentUserName, 
                receiving_client: sampleDataResponse.receiving_client ? String(sampleDataResponse.receiving_client) : "",
                receiving_courier: sampleDataResponse.receiving_courier || "",
                send_email: sampleDataResponse.send_email || false,
                email_subject: sampleDataResponse.email_subject || form.getValues("email_subject"),
                email_body: sampleDataResponse.email_body || form.getValues("email_body"),
            });
        }
    }, [isEditMode, sampleDataResponse, form, currentUserName])

    function handlePreSubmit(data: SampleReceptionFormValues) {
        setPendingFormData(data);
        setIsAuthModalOpen(true);
    }

    async function handleConfirmAction(authData: AuthFormValues) {
        if (!pendingFormData) return;
        setIsAuthModalOpen(false);

        try {
            const payloadToSubmit = JSON.parse(JSON.stringify(pendingFormData));

            if (payloadToSubmit.client) {
                payloadToSubmit.client = Number(payloadToSubmit.client);
            }

            if (payloadToSubmit.receiving_type === 'user') {
                payloadToSubmit.receiving_user = payloadToSubmit.receiving_user || null; 
                payloadToSubmit.receiving_client = null;
                payloadToSubmit.receiving_courier = null;
            } else if (payloadToSubmit.receiving_type === 'client') {
                payloadToSubmit.receiving_client = payloadToSubmit.receiving_client ? Number(payloadToSubmit.receiving_client) : null;
                payloadToSubmit.receiving_user = null;
                payloadToSubmit.receiving_courier = null;
            } else if (payloadToSubmit.receiving_type === 'courier') {
                payloadToSubmit.receiving_user = null;
                payloadToSubmit.receiving_client = null;
                payloadToSubmit.receiving_courier = payloadToSubmit.receiving_courier || "";
            }
            delete payloadToSubmit.receiving_type;

            if (!payloadToSubmit.send_email) {
                payloadToSubmit.email_subject = null;
                payloadToSubmit.email_body = null;
            }

            const flattenedSamples: any[] = [];
            payloadToSubmit.sample_groups.forEach((group: any) => {
                const combinedDose = `${group.dose_value} ${group.dose_unit}`;
                group.batches.forEach((b: any) => {
                    flattenedSamples.push({
                        generic_name: isNaN(Number(group.generic_name)) ? group.generic_name : Number(group.generic_name),
                        pharmaceutical_form: group.pharmaceutical_form,
                        dose: combinedDose,
                        batch: b.batch,
                        quantity: Number(b.quantity),
                        unit: b.unit,
                        notes: b.notes
                    });
                });
            });

            payloadToSubmit.samples = flattenedSamples;
            delete payloadToSubmit.sample_groups;

            payloadToSubmit.audit_change_reason = authData.reason;
            payloadToSubmit.audit_notes = authData.notes;
            payloadToSubmit.audit_user = currentUserName;

            if (isEditMode) {
                await putSampleReception({ id, data: payloadToSubmit }).unwrap()
            } else {
                await postSampleReception(payloadToSubmit).unwrap()
            }

            await showSuccessAlert('¡Proceso completado!', 'Se ha guardado correctamente en la bitácora.')

            if (submitType === 'save') {
                navigate("/sample-reception-log/")
            } else if (submitType === 'create_another') {
                if (isEditMode) {
                    navigate("/reception-samples/add") 
                } else {
                    form.reset({
                        ...form.getValues(),
                        client: "", analysis_request: false, sample_groups: [emptySampleGroup], folio: "",
                        reception_datetime: new Date().toISOString().slice(0, 16), temperature_1: null, temperature_2: null,
                        temperature_3: null, delivering_user: "", notes: "",
                    })
                }
            }
        } catch (error: any) {
            const errorMessage = error?.data?.detail || error?.data?.message || error?.data?.error || 'Error al guardar. Revisa la consola para más detalles.';
            showErrorAlert('Error en la API', errorMessage);
        }
    }

    const currentReceivingType = form.watch("receiving_type");
    const isSendingEmail = form.watch("send_email");

    if (isEditMode && isFetching) {
        return (
            <BaseLayout title="Cargando..." description="Obteniendo información...">
                <div className="flex justify-center items-center h-64 text-muted-foreground">Cargando información...</div>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout title={isEditMode ? "Editar Bitácora de Recepción" : "Bitácora de Recepción"} description="Registra la información del cliente, características de los productos, sus lotes y trazabilidad.">
            <div className="w-full px-4 lg:px-8 pb-8 pt-4 flex flex-col gap-4">
                <div className="flex justify-start">
                    <Button variant="outline" className="gap-2 bg-white shadow-sm" onClick={() => navigate("/reception-samples/list")} type="button">
                        <ClipboardList className="w-4 h-4" /> Ver Todos los Registros
                    </Button>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handlePreSubmit)}>
                        <Card className="w-full bg-white dark:bg-zinc-950 rounded-xl shadow-sm border overflow-visible">
                            <CardContent className="p-0">
                                <div className="p-6 md:p-10 lg:px-12 space-y-12 w-full">

                                    <section className="space-y-5">
                                        <h2 className="text-lg font-bold border-b pb-2">1. Datos del Cliente</h2>
                                        <div className="grid grid-cols-1 gap-6">

                                            <FormInput
                                                control={form.control}
                                                name="client"
                                                label="Cliente"
                                                placeholder={isLoadingClients ? "Cargando..." : "Ingresa ID de cliente y presiona Enter..."}
                                                options={clientOptions}
                                                isIdLookup
                                                required
                                            />

                                            <div className="flex items-start space-x-3 p-4 bg-muted/20 rounded-lg border border-border/50">
                                                <input type="checkbox" id="analysis_request" className="w-4 h-4 mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" {...form.register("analysis_request")} />
                                                <div className="flex flex-col">
                                                    <label htmlFor="analysis_request" className="text-sm font-semibold cursor-pointer flex items-center gap-2">
                                                        <CheckSquare className="w-4 h-4 text-blue-600" /> Se incluye Solicitud de Análisis física
                                                    </label>
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    <section className="space-y-5">
                                        <h2 className="text-lg font-bold border-b pb-2">2. Productos y Lotes Recibidos</h2>
                                        <div className="space-y-6">
                                            {groupFields.map((group, index) => (
                                                <SampleGroupCard
                                                    key={group.id}
                                                    form={form}
                                                    groupIndex={index}
                                                    removeGroup={removeGroup}
                                                    isOnlyGroup={groupFields.length === 1}
                                                    genericNameOptions={genericNameOptions}
                                                    isLoadingGenericNames={isLoadingGenericNames}
                                                    onSearchChange={setSearchTerm}
                                                    pharmaceuticalFormOptions={pharmaceuticalFormOptions}
                                                />
                                            ))}

                                            <Button type="button" variant="outline" className="w-full border-dashed bg-muted/10 py-6 text-muted-foreground hover:text-foreground" onClick={() => appendGroup(emptySampleGroup)}>
                                                <Plus className="mr-2 h-5 w-5" /> Registrar Otro Producto Diferente
                                            </Button>
                                        </div>
                                    </section>

                                    <section className="space-y-5">
                                        <h2 className="text-lg font-bold border-b pb-2">3. Trazabilidad y Condiciones</h2>

                                        <div className="grid grid-cols-1 gap-6">
                                            <div className="space-y-4 pt-2">
                                                <h4 className="font-semibold text-sm flex items-center gap-2"><Thermometer className="w-4 h-4 text-orange-500" /> Registro de Temperaturas (°C)</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                                    <FormInput control={form.control} name="temperature_1" label="Punto 1" type="number" />
                                                    <FormInput control={form.control} name="temperature_2" label="Punto 2" type="number" />
                                                    <FormInput control={form.control} name="temperature_3" label="Punto 3" type="number" />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-2">
                                                <FormInput control={form.control} name="folio" label="Folio de Bitácora" required />
                                                {/* AUTO-RELLENADO Y NO EDITABLE */}
                                                <FormInput control={form.control} name="reception_datetime" label="Fecha y Hora de Recepción" type="datetime-local" disabled required />
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
                                                <div className="space-y-2">
                                                    <FormInput control={form.control} name="receiving_type" label="Tipo de Receptor" options={TYPE_PERSONAL_UNIT_OPTIONS} required />
                                                </div>
                                                {/* USUARIO QUE RECIBE AUTO-RELLENADO Y NO EDITABLE */}
                                                {currentReceivingType === 'user' ? (
                                                    <FormInput control={form.control} name="receiving_user" label="Usuario que Recibe" disabled required />
                                                ) : currentReceivingType === 'client' ? (
                                                    <FormInput control={form.control} name="receiving_client" label="Cliente que Recibe" required />
                                                ) : (
                                                    <FormInput control={form.control} name="receiving_courier" label="Personal / Empresa de Mensajería" required />
                                                )}
                                            </div>

                                            <FormInput control={form.control} name="delivering_user" label="Persona / Usuario que Entrega" required />
                                            <FormInput control={form.control} name="notes" label="Notas / Observaciones Generales" isTextarea />

                                            <div className="mt-4 p-5 bg-blue-50/40 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30">
                                                <div className="flex items-start space-x-3">
                                                    <input type="checkbox" id="send_email" className="w-4 h-4 mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" {...form.register("send_email")} />
                                                    <label htmlFor="send_email" className="text-sm font-semibold cursor-pointer flex items-center gap-2"><Mail className="w-4 h-4 text-blue-600" /> Notificar por correo electrónico al cliente</label>
                                                </div>
                                                {isSendingEmail && (
                                                    <div className="mt-5 pl-7 border-l-2 border-blue-200 dark:border-blue-800/50 space-y-4 animate-in fade-in duration-300">
                                                        <div className="p-5 bg-white dark:bg-zinc-950 rounded-lg border shadow-sm space-y-5">
                                                            <h4 className="text-sm font-semibold flex items-center gap-2"><PenLine className="w-4 h-4 text-blue-500" /> Personalizar Mensaje</h4>
                                                            <FormInput control={form.control} name="email_subject" label="Asunto del Correo" required />
                                                            <FormInput control={form.control} name="email_body" label="Cuerpo del Mensaje" isTextarea required />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </section>

                                    <div className="pt-4 border-t mt-4 flex items-center space-x-4">
                                        <FormActionButtons isEditMode={isEditMode} isSaving={isSaving} submitType={submitType} setSubmitType={setSubmitType} onCancel={() => navigate("/reception-samples/")} />
                                    </div>

                                </div>
                            </CardContent>
                        </Card>
                    </form>
                </Form>

                <SecurityAuthModal
                    isOpen={isAuthModalOpen}
                    onClose={() => setIsAuthModalOpen(false)}
                    onSuccess={handleConfirmAction}
                    isParentLoading={isSaving}
                    actionText={isEditMode ? "actualizar la bitácora de recepción" : "crear un nuevo registro de recepción"}
                    reasonOptions={RECEPTION_REASON_OPTIONS}
                />

            </div>
        </BaseLayout>
    );
}