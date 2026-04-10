import { FormInput } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Trash2, Plus } from "lucide-react"
import { BLOOD_TYPE_OPTIONS, CHRONIC_DISEASE_OPTIONS, ALLERGY_OPTIONS } from "@/utils/choices"

interface MedicalTabProps {
    control: any;
    fields: any[];
    append: (data: any) => void;
    remove: (index: number) => void;
    emptyMedical: any;
}

export function MedicalTab({ control, fields, append, remove, emptyMedical }: MedicalTabProps) {
    return (
        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
            {fields.map((field, index) => (
                <div key={field.id} className="p-5 border border-border/60 rounded-xl bg-muted/10 shadow-sm transition-all hover:shadow-md space-y-5">
                    <div className="flex justify-between items-center border-b border-border/50 pb-3">
                        <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                            <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs">#{index + 1}</span>
                            Ficha Médica
                        </h4>
                        {fields.length > 1 && (
                            <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-3" onClick={() => remove(index)}>
                                <Trash2 className="h-4 w-4 mr-1.5" />
                                <span className="hidden sm:inline">Eliminar Ficha</span>
                            </Button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {index === 0 && (
                            <FormInput control={control} name={`medical_records.${index}.blood_type`} label="Tipo de Sangre" options={BLOOD_TYPE_OPTIONS} />
                        )}
                        <div className={index === 0 ? "" : "md:col-span-2"}>
                            <FormInput control={control} name={`medical_records.${index}.chronic_diseases`} label="Enfermedades Crónicas" options={CHRONIC_DISEASE_OPTIONS} isTextarea />
                        </div>
                    </div>
                    <FormInput control={control} name={`medical_records.${index}.allergies`} label="Alergias" options={ALLERGY_OPTIONS} isTextarea />
                    <FormInput control={control} name={`medical_records.${index}.notes`} label="Notas Médicas" placeholder="EJ. MEDICAMENTOS DE USO REGULAR O CONDICIONES ESPECÍFICAS..." className="uppercase" isTextarea />
                </div>
            ))}
            <Button type="button" variant="outline" onClick={() => append(emptyMedical)} className="w-full border-dashed bg-background py-6 text-muted-foreground hover:text-foreground">
                <Plus className="mr-2 h-5 w-5" /> Agregar Otra Ficha Médica
            </Button>
        </div>
    )
}