"use client"

import { useState } from "react"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"

interface FormatGeneratorModalProps {
  isOpen: boolean
  onClose: () => void
  employee: any // Aquí puedes tipar con tu interfaz de empleado
}

export function FormatGeneratorModal({ isOpen, onClose, employee }: FormatGeneratorModalProps) {
  const [formatType, setFormatType] = useState<string>("")
  
  // Estado para los campos adicionales del Formato 1 (Recursos Informáticos)
  const [fa1Data, setFa1Data] = useState({
    requestType: "ALTA",
    immediateBoss: "",
    requesterName: "",
    needsPc: false,
    needsEmail: false,
    needsVpn: false
  })

  // Estado para los campos adicionales del Formato 2 (Carpetas)
  const [fa2Data, setFa2Data] = useState({
    folderName: "",
    permissions: "LECTURA"
  })

  const handleSubmit = () => {
    // Aquí armas el payload que vas a mandar a tu backend
    const payload = {
      employeeId: employee?.id,
      formatType,
      // Mandamos solo la data que corresponde al formato seleccionado
      extraData: formatType === "FA1" ? fa1Data : fa2Data 
    }
    
    console.log("Enviando al back:", payload)
    // TODO: Aquí va tu llamada a la API (fetch, axios, etc.)
    
    onClose()
    setFormatType("") // Limpiamos el estado
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Generar Formato</DialogTitle>
          <DialogDescription>
            Empleado: <span className="font-semibold text-foreground">{employee?.first_name} {employee?.father_last_name}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="format">Selecciona el formato</Label>
            <Select onValueChange={setFormatType} value={formatType}>
              <SelectTrigger>
                <SelectValue placeholder="Elige un formato..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="FA1">FA1-SI.014-B (Recursos Informáticos)</SelectItem>
                <SelectItem value="FA2">FA2-SI.017-C (Acceso a Carpetas)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* DYNAMIC FIELDS FOR FA1 */}
          {formatType === "FA1" && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              <div className="grid gap-2">
                <Label>Tipo de Solicitud</Label>
                <Select 
                  value={fa1Data.requestType} 
                  onValueChange={(val) => setFa1Data({...fa1Data, requestType: val})}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALTA">Alta</SelectItem>
                    <SelectItem value="MODIFICACION">Modificación</SelectItem>
                    <SelectItem value="BAJA">Baja</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="boss">Jefe Inmediato</Label>
                <Input 
                  id="boss" 
                  placeholder="Nombre del jefe" 
                  value={fa1Data.immediateBoss}
                  onChange={(e) => setFa1Data({...fa1Data, immediateBoss: e.target.value})}
                />
              </div>

              <div className="grid gap-2">
                <Label>Requerimientos de Equipo</Label>
                <div className="flex flex-col gap-2 mt-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="pc" 
                      checked={fa1Data.needsPc} 
                      onCheckedChange={(c) => setFa1Data({...fa1Data, needsPc: !!c})}
                    />
                    <Label htmlFor="pc" className="font-normal cursor-pointer">PC o Laptop</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="email" 
                      checked={fa1Data.needsEmail} 
                      onCheckedChange={(c) => setFa1Data({...fa1Data, needsEmail: !!c})}
                    />
                    <Label htmlFor="email" className="font-normal cursor-pointer">Correo Corporativo</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="vpn" 
                      checked={fa1Data.needsVpn} 
                      onCheckedChange={(c) => setFa1Data({...fa1Data, needsVpn: !!c})}
                    />
                    <Label htmlFor="vpn" className="font-normal cursor-pointer">Acceso VPN</Label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DYNAMIC FIELDS FOR FA2 */}
          {formatType === "FA2" && (
            <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
              <div className="grid gap-2">
                <Label htmlFor="folder">Nombre de la carpeta compartida</Label>
                <Input 
                  id="folder" 
                  placeholder="Ej. /Finanzas/Reportes" 
                  value={fa2Data.folderName}
                  onChange={(e) => setFa2Data({...fa2Data, folderName: e.target.value})}
                />
              </div>
              
              <div className="grid gap-2">
                <Label>Permisos solicitados</Label>
                <Select 
                  value={fa2Data.permissions} 
                  onValueChange={(val) => setFa2Data({...fa2Data, permissions: val})}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LECTURA">Solo Lectura (R)</SelectItem>
                    <SelectItem value="LECTURA_EJECUCION">Lectura y Ejecución (X)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={handleSubmit} disabled={!formatType}>
            Generar y Enviar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}