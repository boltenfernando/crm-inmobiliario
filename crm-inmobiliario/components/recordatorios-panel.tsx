"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { RecordatorioProximo } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Bell, Cake, Briefcase, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { RecordatorioDialog } from "@/components/recordatorio-dialog"

export function RecordatoriosPanel() {
  const [recordatorios, setRecordatorios] = useState<RecordatorioProximo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const supabase = createClient()

  const loadRecordatorios = async () => {
    setIsLoading(true)

    // Llamar a la función de Supabase para obtener recordatorios próximos
    const { data, error } = await supabase.rpc("obtener_recordatorios_proximos", {
      dias_anticipacion: 7,
    })

    if (error) {
      console.error("Error cargando recordatorios:", error)
    } else {
      setRecordatorios(data || [])
    }

    setIsLoading(false)
  }

  useEffect(() => {
    loadRecordatorios()

    // Recargar cada 5 minutos
    const interval = setInterval(loadRecordatorios, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const handleMarcarNotificado = async (id: string) => {
    const { error } = await supabase.from("recordatorios").update({ notificado: true }).eq("id", id)

    if (error) {
      console.error("Error marcando recordatorio:", error)
    } else {
      await loadRecordatorios()
    }
  }

  const getDiasTexto = (dias: number) => {
    if (dias === 0) return "Hoy"
    if (dias === 1) return "Mañana"
    return `En ${dias} días`
  }

  const handleDialogClose = () => {
    setIsDialogOpen(false)
    loadRecordatorios()
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Recordatorios
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground text-center py-4">Cargando...</p>
          ) : recordatorios.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No hay recordatorios próximos</p>
          ) : (
            <div className="space-y-3">
              {recordatorios.map((recordatorio) => (
                <div key={recordatorio.id} className="p-3 border rounded-lg space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2">
                      {recordatorio.tipo === "cumpleanos" ? (
                        <Cake className="h-4 w-4 mt-0.5 text-pink-500" />
                      ) : (
                        <Briefcase className="h-4 w-4 mt-0.5 text-blue-500" />
                      )}
                      <div>
                        <p className="font-medium text-sm">{recordatorio.titulo}</p>
                        <p className="text-xs text-muted-foreground">{recordatorio.nombre_cliente}</p>
                      </div>
                    </div>
                    <Badge
                      variant={recordatorio.dias_restantes === 0 ? "destructive" : "secondary"}
                      className="text-xs"
                    >
                      {getDiasTexto(recordatorio.dias_restantes)}
                    </Badge>
                  </div>
                  {recordatorio.descripcion && (
                    <p className="text-xs text-muted-foreground">{recordatorio.descripcion}</p>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-full text-xs"
                    onClick={() => handleMarcarNotificado(recordatorio.id)}
                  >
                    Marcar como notificado
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <RecordatorioDialog open={isDialogOpen} onOpenChange={handleDialogClose} />
    </>
  )
}
