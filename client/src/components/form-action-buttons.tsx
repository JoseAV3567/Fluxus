"use client"

import { Button } from "@/components/ui/button"
import { Save, PlusCircle } from "lucide-react"

export interface FormActionButtonsProps {
    isEditMode: boolean
    isSaving: boolean
    submitType: 'save' | 'create_another' | 'continue_editing'
    setSubmitType: (type: 'save' | 'create_another' | 'continue_editing') => void
    onCancel: () => void
}

export function FormActionButtons({
    isEditMode,
    isSaving,
    submitType,
    setSubmitType,
    onCancel
}: FormActionButtonsProps) {
    return (
        <div className="flex flex-wrap items-center gap-3 pt-6 border-t mt-8">
            {/* BOTÓN PRINCIPAL: CAMBIA ENTRE ACTUALIZAR Y GUARDAR */}
            <Button
                type="submit"
                disabled={isSaving}
                onClick={() => setSubmitType('save')}
                className="uppercase px-8 bg-zinc-900 text-white hover:bg-zinc-800"
            >
                {isSaving && submitType === 'save'
                    ? (isEditMode ? "ACTUALIZANDO..." : "GUARDANDO...")
                    : <><Save className="w-4 h-4 mr-2" /> {isEditMode ? "ACTUALIZAR" : "GUARDAR"}</>
                }
            </Button>

            {/* BOTÓN SECUNDARIO: SÓLO SE MUESTRA SI NO ES MODO EDICIÓN */}
            {!isEditMode && (
                <Button
                    type="submit"
                    variant="outline"
                    disabled={isSaving}
                    onClick={() => setSubmitType('create_another')}
                    className="uppercase px-6"
                >
                    <PlusCircle className="w-4 h-4 mr-2" /> GUARDAR Y OTRO
                </Button>
            )}

            <Button
                variant="ghost"
                type="button"
                onClick={onCancel}
                className="uppercase px-6 ml-auto"
            >
                CANCELAR
            </Button>
        </div>
    )
}