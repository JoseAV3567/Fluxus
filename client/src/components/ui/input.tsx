import * as React from "react"
import { cn } from "@/lib/utils"
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form"
import { Check, ChevronDown, X, Search, Loader2 } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"

// --- COMPONENTE BASE INPUT ---
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 box-border",
        className
      )}
      {...props}
    />
  )
}

// --- INTERFAZ PARA OPCIONES ---
export interface Option {
  id?: string | number;
  value?: string | number;
  name?: string;
  label?: string;
}

interface FormInputProps extends React.ComponentProps<"input"> {
  control: any;
  name: string;
  label: string;
  options?: Option[];
  multiple?: boolean;
  isTextarea?: boolean;
  required?: boolean;
  isIdLookup?: boolean; 
  onAsyncIdSearch?: (id: string) => Promise<Option | null>; 
  numbersOnly?: boolean; 
}

function FormInput({
  control,
  name,
  label,
  className,
  type,
  placeholder,
  options,
  multiple,
  isTextarea,
  required,
  disabled,
  isIdLookup,
  onAsyncIdSearch,
  numbersOnly, // <-- LO EXTRAEMOS AQUÍ
  ...props
}: FormInputProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  const [lookupDisplayVal, setLookupDisplayVal] = React.useState("");
  const [isSearchingLookup, setIsSearchingLookup] = React.useState(false);

  React.useEffect(() => {
    if (!options) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [options]);

  const filteredOptions = options?.filter(opt => {
    const labelToSearch = String(opt.name || opt.label || "").toUpperCase();
    const idToSearch = String(opt.id ?? opt.value ?? "").toUpperCase();
    const term = searchTerm.toUpperCase();
    return labelToSearch.includes(term) || idToSearch.includes(term);
  });

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const isPassword = type === "password";

        // EFECTO PARA SINCRONIZAR EL MODO LOOKUP (Muestra SOLO el nombre)
        if (isIdLookup) {
          React.useEffect(() => {
            if (field.value && !isSearchingLookup) {
              const opt = options?.find(o => String(o.id ?? o.value) === String(field.value));
              if (opt) {
                setLookupDisplayVal(String(opt.name ?? opt.label).toUpperCase());
              } else {
                setLookupDisplayVal(String(field.value).toUpperCase());
              }
            } else if (!field.value && !isSearchingLookup) {
              setLookupDisplayVal("");
            }
          }, [field.value, options]);
        }

        const handleLookupKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
          if (e.key === 'Enter') {
            e.preventDefault(); 
            
            const term = lookupDisplayVal.trim().toUpperCase();
            if (!term) return;

            const foundOpt = options?.find(o => String(o.id ?? o.value).toUpperCase() === term);

            if (foundOpt) {
              const optId = String(foundOpt.id ?? foundOpt.value);
              const optLabel = String(foundOpt.name || foundOpt.label || "").toUpperCase();
              field.onChange(optId); // Guarda el ID en el form
              setLookupDisplayVal(optLabel); // Muestra SOLO el nombre
              return;
            }

            if (onAsyncIdSearch) {
              setIsSearchingLookup(true);
              try {
                const apiResult = await onAsyncIdSearch(term);
                if (apiResult) {
                  const optId = String(apiResult.id ?? apiResult.value);
                  const optLabel = String(apiResult.name || apiResult.label || "").toUpperCase();
                  field.onChange(optId);
                  setLookupDisplayVal(optLabel); 
                } else {
                  field.onChange("");
                  setLookupDisplayVal("NO ENCONTRADO");
                  setTimeout(() => setLookupDisplayVal(term), 1500);
                }
              } catch (error) {
                field.onChange("");
                setLookupDisplayVal("ERROR EN BÚSQUEDA");
                setTimeout(() => setLookupDisplayVal(term), 1500);
              } finally {
                setIsSearchingLookup(false);
              }
            } else {
              field.onChange("");
              setLookupDisplayVal("NO ENCONTRADO");
              setTimeout(() => setLookupDisplayVal(term), 1500);
            }
          }
        };

        return (
          <FormItem className={cn("w-full", className)}>
            <FormLabel className="flex items-center">
              {label}
              {required && <span className="text-destructive ml-1 text-sm">*</span>}
            </FormLabel>

            <FormControl>
              {isIdLookup ? (
                <div className="relative">
                  <Input
                    placeholder={placeholder || "INGRESA EL ID Y PRESIONA ENTER..."}
                    disabled={disabled || isSearchingLookup}
                    {...props}
                    {...field}
                    value={lookupDisplayVal}
                    onChange={(e) => {
                      let val = e.target.value.toUpperCase();
                      if (numbersOnly) val = val.replace(/[^0-9]/g, '');
                      setLookupDisplayVal(val);
                      if (field.value) field.onChange(""); 
                    }}
                    onKeyDown={handleLookupKeyDown}
                    className={cn("uppercase pr-20", isSearchingLookup && "opacity-70")}
                    autoComplete="off"
                  />
                  {isSearchingLookup && (
                    <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                  {!isSearchingLookup && !field.value && (
                    <div className="pointer-events-none absolute right-2 top-2 flex h-5 items-center rounded border bg-muted px-1.5 text-[10px] font-medium text-muted-foreground opacity-50 transition-opacity">
                      ENTER ↵
                    </div>
                  )}
                </div>
              ) : options ? (
                <div ref={containerRef} className="relative w-full">
                  <div 
                    className={cn(
                      "flex min-h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm outline-none transition-colors box-border",
                      isOpen && "ring-1 ring-ring border-ring",
                      disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
                    )}
                    onClick={() => { if (!disabled) setIsOpen(!isOpen); }}
                  >
                    <div className="flex flex-wrap gap-1 uppercase overflow-hidden">
                      {multiple && Array.isArray(field.value) ? (
                        field.value.length > 0 ? (
                          field.value.map((valId: string) => {
                            const option = options.find(o => String(o.id ?? o.value) === String(valId));
                            const display = option?.name || option?.label || valId;
                            return (
                              <span key={valId} className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
                                {display}
                                <X
                                  className={cn("h-3 w-3", disabled ? "cursor-not-allowed" : "cursor-pointer hover:text-destructive")}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!disabled) field.onChange(field.value.filter((v: string) => v !== valId));
                                  }}
                                />
                              </span>
                            )
                          })
                        ) : <span className="text-muted-foreground">{placeholder || "SELECCIONA..."}</span>
                      ) : (
                        <span className={cn("truncate", field.value ? "text-foreground" : "text-muted-foreground")}>
                          {field.value ? (() => {
                            const selectedOpt = options.find(o => String(o.id ?? o.value) === String(field.value));
                            if (selectedOpt) {
                                return String(selectedOpt.name || selectedOpt.label || "").toUpperCase();
                            }
                            return placeholder || "SELECCIONA...";
                          })() : (placeholder || "SELECCIONA...")}
                        </span>
                      )}
                    </div>
                    <ChevronDown className="h-4 w-4 shrink-0 opacity-50 ml-2" />
                  </div>

                  {isOpen && (
                    <div className="absolute top-full left-0 z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-border bg-popover text-popover-foreground shadow-md p-1 uppercase">
                      <div className="sticky top-0 z-10 bg-popover pb-1 mb-1 border-b border-border px-1 pt-1">
                        <div className="flex items-center rounded-sm px-2 py-1 bg-muted/50">
                          <Search className="mr-2 h-4 w-4 opacity-50" />
                          <input
                            className="flex h-6 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground uppercase"
                            placeholder="Buscar por ID o Nombre..."
                            autoFocus
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value.toUpperCase())}
                          />
                        </div>
                      </div>

                      {filteredOptions && filteredOptions.length > 0 ? (
                        filteredOptions.map((opt) => {
                          const optId = String(opt.id ?? opt.value ?? "");
                          const optLabel = String(opt.name || opt.label || "").toUpperCase();
                          
                          const isSelected = multiple && Array.isArray(field.value)
                            ? field.value.includes(optId)
                            : String(field.value) === optId;

                          return (
                            <div
                              key={optId}
                              className={cn(
                                "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                                isSelected && "bg-accent/50"
                              )}
                              onClick={() => {
                                if (multiple) {
                                  const currentVal = Array.isArray(field.value) ? field.value : [];
                                  const newVal = isSelected
                                    ? currentVal.filter(v => v !== optId)
                                    : [...currentVal, optId];
                                  field.onChange(newVal);
                                } else {
                                  field.onChange(optId);
                                  setIsOpen(false);
                                  setSearchTerm("");
                                }
                              }}
                            >
                              {isSelected && <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center"><Check className="h-4 w-4" /></span>}
                              {optLabel}
                            </div>
                          )
                        })
                      ) : (
                        <div className="py-2 text-center text-xs text-muted-foreground">
                          NO SE ENCONTRARON RESULTADOS
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : isTextarea ? (
                <Textarea
                  placeholder={placeholder?.toUpperCase()}
                  disabled={disabled}
                  {...props}
                  {...field}
                  value={field.value?.toString().toUpperCase() || ""}
                  onChange={(e) => {
                    let val = e.target.value.toUpperCase();
                    // Lógica para números en Textarea (por si se necesita)
                    if (numbersOnly) val = val.replace(/[^0-9]/g, '');
                    field.onChange(val);
                  }}
                  className={cn("uppercase min-h-[80px] w-full bg-background box-border")}
                />
              ) : (
                <Input
                  type={type}
                  placeholder={placeholder?.toUpperCase()}
                  disabled={disabled}
                  {...props}
                  {...field}
                  value={isPassword ? (field.value || "") : (field.value?.toString().toUpperCase() || "")}
                  onChange={(e) => {
                    let val = isPassword ? e.target.value : e.target.value.toUpperCase();
                    // <-- AQUÍ APLICAMOS EL FILTRO
                    if (numbersOnly) {
                      val = val.replace(/[^0-9]/g, '');
                    }
                    field.onChange(val);
                  }}
                  className={cn(!isPassword && "uppercase", "w-full")}
                />
              )}
            </FormControl>
            <FormMessage />
          </FormItem>
        )
      }}
    />
  )
}

export { Input, FormInput }