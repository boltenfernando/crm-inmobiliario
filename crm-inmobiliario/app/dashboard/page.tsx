import { ClientList } from "@/components/client-list"
import { RecordatoriosPanel } from "@/components/recordatorios-panel"
import { ProximosContactosPanel } from "@/components/proximos-contactos-panel"
import { DashboardHeader } from "@/components/dashboard-header"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <div className="container mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna izquierda: Lista de clientes (2/3 del ancho) */}
          <div className="lg:col-span-2">
            <ClientList />
          </div>

          {/* Columna derecha: Recordatorios y próximos contactos (1/3 del ancho) */}
          <div className="space-y-6">
            <RecordatoriosPanel />
            <ProximosContactosPanel />
          </div>
        </div>
      </div>
    </div>
  )
}
