import { FormInput } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Trash2, Plus } from "lucide-react"
import { RELATIONSHIP_OPTIONS } from "@/utils/choices"

interface EmergencyTabProps {
    control: any;
    fields: any[];
    append: (data: any) => void;
    remove: (index: number) => void;
    emptyContact: any;
}

export function EmergencyTab({ control, fields, append, remove, emptyContact }: EmergencyTabProps) {
    return (
        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
            {fields.map((field, index) => (
                <div key={field.id} className="p-5 border border-border/60 rounded-xl bg-muted/10 shadow-sm transition-all hover:shadow-md space-y-5">
                    <div className="flex justify-between items-center border-b border-border/50 pb-3">
                        <h4 className="font-semibold text-sm text-foreground flex items-center gap-2">
                            <span className="bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs">#{index + 1}</span>
                            Información del Contacto
                        </h4>
                        {fields.length > 1 && (
                            <Button type="button" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-3" onClick={() => remove(index)}>
                                <Trash2 className="h-4 w-4 mr-1.5" />
                                <span className="hidden sm:inline">Eliminar Contacto</span>
                            </Button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <FormInput 
                            control={control} 
                            name={`emergency_contacts.${index}.name`} 
                            label="Nombre Completo" 
                            placeholder="EJ. MARÍA PÉREZ" 
                            className="uppercase" 
                            required 
                        />
                        
                        <FormInput 
                            control={control} 
                            name={`emergency_contacts.${index}.relationship`} 
                            label="Parentesco" 
                            options={RELATIONSHIP_OPTIONS} 
                            required 
                        />
                        
                        {/* --- CAMPO DE TELÉFONO MODIFICADO --- */}
                        <FormInput 
                            control={control} 
                            name={`emergency_contacts.${index}.phone`} 
                            label="Teléfono" 
                            placeholder="EJ. 55 1234 5678" 
                            type="tel" 
                            maxLength={10}
                            onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                            }}
                            required 
                        />
                        
                        {/* --- CAMPO DE SEGUNDO TELÉFONO MODIFICADO --- */}
                        <FormInput 
                            control={control} 
                            name={`emergency_contacts.${index}.second_phone`} 
                            label="Segundo Teléfono" 
                            placeholder="EJ. 55 8765 4321" 
                            type="tel" 
                            maxLength={10}
                            onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                            }}
                        />
                        
                        <FormInput 
                            control={control} 
                            name={`emergency_contacts.${index}.email`} 
                            label="Correo Electrónico" 
                            placeholder="EJ. CONTACTO@CORREO.COM" 
                            type="email" 
                        />
                        
                        <FormInput 
                            control={control} 
                            name={`emergency_contacts.${index}.address`} 
                            label="Dirección" 
                            placeholder="EJ. AV. INSURGENTES SUR 123" 
                            className="uppercase" 
                        />
                    </div>
                </div>
            ))}
            <Button type="button" variant="outline" onClick={() => append(emptyContact)} className="w-full border-dashed bg-background py-6 text-muted-foreground hover:text-foreground">
                <Plus className="mr-2 h-5 w-5" /> Agregar Otro Contacto de Emergencia
            </Button>
        </div>
    )
}