"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { ProximoContacto } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ContactoDialog } from "@/components/contacto-dialog"

export function ProximosContactosPanel() {
  const [contactos, setContactos] = useState<ProximoContacto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const supabase = createClient()

  const loadContactos = async () => {
    setIsLoading(true)

    // Llamar a la función de Supabase para obtener próximos contactos
    const { data, error } = await supabase.rpc("obtener_proximos_contactos", {
      dias_adelante: 7,
    })

    if (error) {
      console.error("Error cargando contactos:", error)
    } else {
      setContactos(data || [])
    }

    setIsLoading(false)
  }

  useEffect(() => {
    loadContactos()

    // Recargar cada 5 minutos
    const interval = setInterval(loadContactos, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const handleMarcarCompletado = async (id: string) => {
    const { error } = await supabase.from("contactos").update({ completado: true }).eq("id", id)

    if (error) {
      console.error("Error marcando contacto:", error)
    } else {
      await loadContactos()
    }
  }

  const getDiasTexto = (dias: number) => {
    if (dias === 0) return "Hoy"
    if (dias === 1) return "Mañana"
    return `En ${dias} días`
  }

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case "llamada":
        return "bg-blue-500"
      case "email":
        return "bg-green-500"
      case "whatsapp":
        return "bg-emerald-500"
      case "reunion":
        return "bg-purple-500"
      case "visita":
        return "bg-orange-500"
      default:
        return "bg-gray-500"
    }
  }

  const handleDialogClose = () => {
    setIsDialogOpen(false)
    loadContactos()
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Próximos Contactos
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground text-center py-4">Cargando...</p>
          ) : contactos.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No hay contactos programados</p>
          ) : (
            <div className="space-y-3">
              {contactos.map((contacto) => (
                <div key={contacto.id} className="p-3 border rounded-lg space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={getTipoColor(contacto.tipo)}>{contacto.tipo}</Badge>
                        <Badge
                          variant={contacto.dias_restantes === 0 ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {getDiasTexto(contacto.dias_restantes)}
                        </Badge>
                      </div>
                      <p className="font-medium text-sm">{contacto.nombre_cliente}</p>
                      {contacto.notas && <p className="text-xs text-muted-foreground mt-1">{contacto.notas}</p>}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-full text-xs"
                    onClick={() => handleMarcarCompletado(contacto.id)}
                  >
                    Marcar como completado
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ContactoDialog open={isDialogOpen} onOpenChange={handleDialogClose} />
    </>
  )
}
