import * as React from "react"
import { cn } from "@/lib/utils"
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form"
import { Check, ChevronDown, X, Search } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"

// --- COMPONENTE BASE INPUT ---
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

// --- INTERFAZ PARA OPCIONES ---
interface Option {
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
  disabled, // <-- Extraemos la propiedad disabled
  ...props
}: FormInputProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  // Cerrar al hacer click fuera y limpiar búsqueda
  React.useEffect(() => {
    if (!options) return;
    const handleClickOutside = () => {
      setIsOpen(false);
      setSearchTerm("");
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [options]);

  // Filtrar opciones basándose en el término de búsqueda
  const filteredOptions = options?.filter(opt => {
    const labelToSearch = String(opt.name || opt.label || "").toUpperCase();
    return labelToSearch.includes(searchTerm.toUpperCase());
  });

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const isPassword = type === "password";

        return (
          <FormItem className={className}>
            <FormLabel>
              {label}
              {required && <span className="text-red-500 ml-1 text-base leading-none">*</span>}
            </FormLabel>

            <FormControl>
              {options ? (
                /* --- MODO SELECT (UNITARIO O MULTIPLE) --- */
                <div
                  className="relative"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!disabled) setIsOpen(!isOpen); // Solo abre si no está deshabilitado
                  }}
                >
                  <div className={cn(
                    "flex min-h-[36px] w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow]",
                    isOpen && "border-ring ring-ring/50 ring-[3px]",
                    disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer" // Estilos de deshabilitado
                  )}>
                    <div className="flex flex-wrap gap-1 uppercase">
                      {multiple && Array.isArray(field.value) ? (
                        field.value.length > 0 ? (
                          field.value.map((valId: string) => {
                            const option = options.find(o => String(o.id ?? o.value) === String(valId));
                            const display = option?.name || option?.label || valId;
                            return (
                              <span key={valId} className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                                {display}
                                <X
                                  className={cn("h-3 w-3", disabled ? "cursor-not-allowed" : "cursor-pointer hover:text-destructive")}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (!disabled) { // Solo borra el tag si no está deshabilitado
                                      field.onChange(field.value.filter((v: string) => v !== valId));
                                    }
                                  }}
                                />
                              </span>
                            )
                          })
                        ) : <span className="text-muted-foreground">{placeholder || "SELECCIONA..."}</span>
                      ) : (
                        <span className={field.value ? "text-foreground" : "text-muted-foreground"}>
                          {options.find(o => String(o.id ?? o.value) === String(field.value))?.name?.toUpperCase() ||
                            options.find(o => String(o.id ?? o.value) === String(field.value))?.label?.toUpperCase() ||
                            placeholder || "SELECCIONA..."}
                        </span>
                      )}
                    </div>
                    <ChevronDown className="h-4 w-4 opacity-50 ml-2" />
                  </div>

                  {isOpen && (
                    <div className="absolute top-full left-0 z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-white shadow-md p-1 uppercase">

                      {/* --- INPUT DE BÚSQUEDA --- */}
                      <div className="sticky top-0 z-10 bg-white pb-1 mb-1 border-b px-1 pt-1">
                        <div className="flex items-center rounded-sm px-2 py-1">
                          <Search className="mr-2 h-4 w-4 opacity-50" />
                          <input
                            className="flex h-6 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground uppercase"
                            placeholder="Buscar..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value.toUpperCase())}
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                      </div>

                      {/* --- RESULTADOS --- */}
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
                                "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm hover:bg-accent",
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
                              {isSelected && (
                                <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                                  <Check className="h-4 w-4" />
                                </span>
                              )}
                              {optLabel}
                            </div>
                          )
                        })
                      ) : (
                        <div className="py-2 text-center text-xs text-muted-foreground">
                          NO SE ENCONTRARON RESULTADOS
                        </div>
                      )}

                      {multiple && Array.isArray(field.value) && field.value.length > 0 && (
                        <div
                          className="border-t border-zinc-100 mt-1 py-2 text-center text-xs cursor-pointer hover:bg-accent text-muted-foreground"
                          onClick={(e) => { e.stopPropagation(); field.onChange([]); }}
                        >
                          LIMPIAR SELECCIÓN
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : isTextarea ? (
                /* --- MODO TEXTAREA --- */
                <Textarea
                  placeholder={placeholder?.toUpperCase()}
                  disabled={disabled} // <-- Pasamos disabled al textarea
                  {...field}
                  {...(props as any)}
                  value={field.value?.toString().toUpperCase() || ""}
                  onChange={(e) => {
                    field.onChange(e.target.value.toUpperCase());
                  }}
                  className={cn("uppercase min-h-[100px]", className)}
                />
              ) : (
                /* --- MODO INPUT NORMAL --- */
                <Input
                  type={type}
                  placeholder={placeholder?.toUpperCase()}
                  disabled={disabled} // <-- Pasamos disabled al input base
                  {...field}
                  {...props}
                  value={isPassword ? (field.value || "") : (field.value?.toString().toUpperCase() || "")}
                  onChange={(e) => {
                    const val = isPassword ? e.target.value : e.target.value.toUpperCase();
                    field.onChange(val);
                  }}
                  className={cn(!isPassword && "uppercase", className)}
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