import { FormInput } from "@/components/ui/input"

interface FinancialTabProps {
    control: any;
}

// -*- EJEMPLO DE OPCIONES DE MONEDA -*-
const CURRENCY_OPTIONS = [
    { label: "PESO MEXICANO (MXN)", value: "MXN" },
    { label: "DÓLAR ESTADOUNIDENSE (USD)", value: "USD" },
    { label: "EURO (EUR)", value: "EUR" },
    { label: "LIBRA ESTERLINA (GBP)", value: "GBP" },
    { label: "YEN JAPONÉS (JPY)", value: "JPY" }
];


export function FinancialTab({ control }: FinancialTabProps) {
    return (
        <div className="p-6 border border-border/50 rounded-xl bg-background space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormInput
                    control={control}
                    name="financial_info.rfc"
                    label="RFC"
                    placeholder="EJ. XAXX010101000"
                    className="uppercase"
                    required
                />
                <FormInput
                    control={control}
                    name="financial_info.account_number"
                    label="Número de Cuenta"
                    placeholder="EJ. 0123456789"
                    required
                />

                <FormInput
                    control={control}
                    name="financial_info.currency_type"
                    label="Tipo de Moneda"
                    options={CURRENCY_OPTIONS}
                    required
                />
                <FormInput
                    control={control}
                    name="financial_info.credit_limit"
                    label="Límite de Crédito"
                    type="number"
                    step="0.01"
                    placeholder="EJ. 50000.00"
                    required
                />
            </div>
        </div>
    )
}