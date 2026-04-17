import { FormInput } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Trash2, Plus } from "lucide-react"
import { useEffect, useRef } from "react"
import { useWatch } from "react-hook-form"
import { 
    useGetCountrySelectQuery, 
    useGetStateSelectQuery, 
    useGetCitySelectQuery 
} from '@/services/base.services'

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
                
                {/* --- NÚMERO EXTERIOR MODIFICADO --- */}
                <FormInput 
                    control={control} 
                    name={`addresses.${index}.exterior_number`} 
                    label="No. Exterior" 
                    placeholder="EJ. 222" 
                    className="uppercase" 
                    onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, '');
                    }}
                    required 
                />
                
                <FormInput control={control} name={`addresses.${index}.interior_number`} label="No. Interior" placeholder="EJ. DEPTO 4B" className="uppercase" />

                <div className="md:col-span-2">
                    <FormInput control={control} name={`addresses.${index}.neighborhood`} label="Colonia" placeholder="EJ. JUÁREZ" className="uppercase" required />
                </div>
                
                {/* --- CÓDIGO POSTAL MODIFICADO --- */}
                <FormInput 
                    control={control} 
                    name={`addresses.${index}.zip_code`} 
                    label="Código Postal" 
                    placeholder="EJ. 06600" 
                    maxLength={5}
                    onInput={(e: React.ChangeEvent<HTMLInputElement>) => {
                        e.target.value = e.target.value.replace(/[^0-9]/g, '');
                    }}
                    required 
                />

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

interface AddressesTabProps {
    control: any;
    fields: any[];
    append: (data: any) => void;
    remove: (index: number) => void;
    setValue: any;
    emptyAddress: any;
}

export function AddressesTab({ control, fields, append, remove, setValue, emptyAddress }: AddressesTabProps) {
    return (
        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
            {fields.map((field, index) => (
                <AddressCard key={field.id} control={control} index={index} removeAddress={remove} canRemove={fields.length > 1} setValue={setValue} />
            ))}
            <Button type="button" variant="outline" onClick={() => append(emptyAddress)} className="w-full border-dashed bg-background py-6 text-muted-foreground hover:text-foreground">
                <Plus className="mr-2 h-5 w-5" /> Agregar Otra Dirección
            </Button>
        </div>
    )
}