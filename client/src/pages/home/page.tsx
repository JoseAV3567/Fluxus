"use client"

import { BaseLayout } from "@/components/layouts/base-layout"

// Datos de ejemplo adaptados a un esquema monocromático
const assignedModules = [
  {
    id: 1,
    name: "Facturación Electrónica",
    icon: "📄",
    colorClass: "bg-secondary text-secondary-foreground",
    permissions: ["Lectura", "Emisión", "Cancelación"],
    status: "Activo"
  },
  {
    id: 2,
    name: "Reportes Operativos",
    icon: "📊",
    colorClass: "bg-secondary text-secondary-foreground",
    permissions: ["Solo Lectura", "Descarga CSV"],
    status: "Activo"
  },
  {
    id: 3,
    name: "Auditoría de Procesos",
    icon: "🔍",
    colorClass: "bg-muted text-muted-foreground",
    permissions: ["Consulta Limitada"],
    status: "Restringido"
  },
  {
    id: 3,
    name: "Auditoría de Procesos",
    icon: "🔍",
    colorClass: "bg-muted text-muted-foreground",
    permissions: ["Consulta Limitada"],
    status: "Restringido"
  },
  {
    id: 3,
    name: "Auditoría de Procesos",
    icon: "🔍",
    colorClass: "bg-muted text-muted-foreground",
    permissions: ["Consulta Limitada"],
    status: "Restringido"
  },
  {
    id: 3,
    name: "Auditoría de Procesos",
    icon: "🔍",
    colorClass: "bg-muted text-muted-foreground",
    permissions: ["Consulta Limitada"],
    status: "Restringido"
  }
]

export default function DashboardPrincipal() {
  return (
    <BaseLayout
      title="Panel Principal"
      description="Resumen de cuenta, módulos asignados y nivel de acceso para Terceros Autorizados."
    >
      {/* Vista para dispositivos móviles */}
      <div className="md:hidden">
        <div className="flex items-center justify-center h-96 border rounded-lg bg-muted/20">
          <div className="text-center p-8">
            <h3 className="text-lg font-semibold mb-2">Panel Principal</h3>
            <p className="text-muted-foreground">
              Por favor, acceda desde un equipo con mayor resolución de pantalla para visualizar el dashboard completo.
            </p>
          </div>
        </div>
      </div>

      {/* Vista de escritorio - Layout y márgenes mantenidos */}
      <div className="hidden h-full flex-1 flex-col md:flex space-y-4 text-foreground bg-background/50 p-4 rounded-xl">

        <div className="flex flex-col lg:flex-row gap-8">
          {/* COLUMNA IZQUIERDA (Contenido Principal) */}
          <main className="flex-1 flex flex-col gap-8">

            {/* Hero Section (Blanco y Negro adaptativo al theme) */}
            <div className="bg-foreground text-background rounded-[2rem] p-10 flex items-center justify-between shadow-lg relative overflow-hidden">
              <div className="z-10">
                <h1 className="text-3xl font-light mb-1">Good Morning!</h1>
                <h2 className="text-5xl font-bold mb-4 tracking-tight">Juan Carlos.</h2>
                <p className="text-background/80 mb-8 font-medium">contacto@quallycorp.com</p>
                <div className="flex items-center gap-3">
                  <span className="bg-background/20 text-background px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm border border-background/20">
                    Rol: ADMINISTRADOR
                  </span>

                </div>
              </div>
              {/* Placeholder para la imagen del usuario */}
              <div className="z-10 hidden md:block">
                <div className="w-48 h-48 bg-background/10 rounded-full flex items-center justify-center border border-background/20 backdrop-blur-md">
                  <span className="text-background/80 text-sm font-medium">Foto de Perfil</span>
                </div>
              </div>
            </div>

            {/* Sección: Módulos Asignados */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-foreground">Módulos Asignados</h3>
                <span className="text-sm text-muted-foreground">{assignedModules.length} módulos disponibles</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {assignedModules.map((module) => (
                  <div key={module.id} className="bg-card p-5 rounded-2xl shadow-sm border border-border flex flex-col gap-4">
                    <div className="flex items-start justify-between">
                      <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl ${module.colorClass}`}>
                        {module.icon}
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-md font-medium ${module.status === 'Activo' ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground border border-border'}`}>
                        {module.status}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-bold text-card-foreground text-lg mb-1">{module.name}</h4>
                      <p className="text-xs text-muted-foreground font-medium mb-3">Permisos otorgados:</p>
                      <div className="flex flex-wrap gap-2">
                        {module.permissions.map((perm, idx) => (
                          <span key={idx} className="bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded-md font-medium">
                            {perm}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sección:  */}

          </main>

          {/* COLUMNA DERECHA (Sidebar Calendario) */}
          <aside className="w-full lg:w-96 flex flex-col gap-6">

            {/* Calendar Card monocromática */}
            <div className="bg-card p-6 rounded-[2rem] shadow-sm border border-border">
              <h3 className="font-bold text-lg mb-6 text-card-foreground">Calendario Operativo</h3>
              <div className="text-center font-semibold text-sm mb-6 flex justify-between px-2 items-center">
                <button className="text-muted-foreground hover:text-foreground transition px-2 py-1">&lt;</button>
                <span className="text-foreground tracking-wide">Abril 2026</span>
                <button className="text-muted-foreground hover:text-foreground transition px-2 py-1">&gt;</button>
              </div>

              {/* Días de la semana */}
              <div className="grid grid-cols-7 text-center text-xs font-bold text-muted-foreground mb-4">
                <div>D</div><div>L</div><div>M</div><div>M</div><div>J</div><div>V</div><div>S</div>
              </div>

              {/* Números de los días */}
              <div className="grid grid-cols-7 text-center text-sm gap-y-6 text-foreground font-medium">
                <div className="text-muted-foreground/30">29</div>
                <div className="text-muted-foreground/30">30</div>
                <div className="text-muted-foreground/30">31</div>
                <div>01</div><div>02</div><div>03</div><div>04</div>
                <div>05</div><div>06</div><div>07</div>
                {/* Día actual destacado (Invertido: Negro en claro, Blanco en oscuro) */}
                <div className="bg-foreground text-background rounded-full w-8 h-8 flex items-center justify-center mx-auto shadow-md font-bold">08</div>
                <div>09</div><div>10</div><div>11</div>
                <div>12</div><div>13</div><div>14</div><div>15</div><div>16</div><div>17</div><div>18</div>
                <div>19</div><div>20</div><div>21</div><div>22</div><div>23</div><div>24</div><div>25</div>
                <div>26</div><div>27</div><div>28</div><div>29</div><div>30</div>
                <div className="text-muted-foreground/30">01</div><div className="text-muted-foreground/30">02</div>
              </div>

              {/* Eventos Operativos monocromáticos */}
              <div className="mt-8 pt-6 border-t border-border">
                <h4 className="text-sm font-bold text-foreground mb-4">Próximos Eventos</h4>
                <div className="space-y-4">
                  <div className="flex gap-3 items-start">
                    {/* Punto negro/blanco */}
                    <div className="w-2.5 h-2.5 mt-1 rounded-full bg-foreground shrink-0"></div>
                    <div>
                      <p className="text-sm font-bold text-foreground">Cierre de Facturación</p>
                      <p className="text-xs text-muted-foreground mt-0.5 font-medium">15 Abril 2026</p>
                    </div>
                  </div>
                  <div className="flex gap-3 items-start">
                    {/* Punto gris oscuro/claro */}
                    <div className="w-2.5 h-2.5 mt-1 rounded-full bg-foreground/50 shrink-0"></div>
                    <div>
                      <p className="text-sm font-bold text-foreground">Renovación de Permisos</p>
                      <p className="text-xs text-muted-foreground mt-0.5 font-medium">30 Abril 2026</p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </aside>
        </div>

      </div>
    </BaseLayout>
  )
}