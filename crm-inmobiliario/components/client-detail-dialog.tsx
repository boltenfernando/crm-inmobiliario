"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Cliente } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Pencil, Phone, Mail, MapPin, Briefcase, Calendar, MessageSquare } from "lucide-react"
import { ContactoDialog } from "@/components/contacto-dialog"

interface ClientDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cliente: Cliente | null
  onEdit: (cliente: Cliente) => void
}

interface Contacto {
  id: string
  tipo: string
  fecha_programada: string
  fecha_contacto?: string
  completado: boolean
  notas?: string
  created_at: string
}

export function ClientDetailDialog({ open, onOpenChange, cliente, onEdit }: ClientDetailDialogProps) {
  const [contactos, setContactos] = useState<Contacto[]>([])
  const [isContactoDialogOpen, setIsContactoDialogOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (open && cliente) {
      loadContactos()
    }
  }, [open, cliente])

  const loadContactos = async () => {
    if (!cliente) return

    const { data, error } = await supabase
      .from("contactos")
      .select("*")
      .eq("cliente_id", cliente.id)
      .order("fecha_programada", { ascending: false })

    if (error) {
      console.error("Error cargando contactos:", error)
    } else {
      setContactos(data || [])
    }
  }

  const handleContactoDialogClose = () => {
    setIsContactoDialogOpen(false)
    loadContactos()
  }

  if (!cliente) return null

  const getCategoriaColor = (categoria?: string) => {
    switch (categoria) {
      case "A+":
        return "bg-purple-500 text-white"
      case "A":
        return "bg-blue-500 text-white"
      case "B":
        return "bg-green-500 text-white"
      case "C":
        return "bg-yellow-500 text-black"
      case "D":
        return "bg-gray-500 text-white"
      default:
        return "bg-gray-300 text-black"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-AR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <DialogTitle className="text-2xl">
                  {cliente.apellido}, {cliente.nombre}
                </DialogTitle>
                {cliente.categoria && (
                  <Badge className={getCategoriaColor(cliente.categoria)}>{cliente.categoria}</Badge>
                )}
              </div>
              <Button variant="outline" size="sm" onClick={() => onEdit(cliente)}>
                <Pencil className="h-4 w-4 mr-2" />
                Editar
              </Button>
            </div>
          </DialogHeader>

          <Tabs defaultValue="info" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="info">Información</TabsTrigger>
              <TabsTrigger value="contactos">Historial de Contactos</TabsTrigger>
            </TabsList>

            <TabsContent value="info" className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Información de Contacto */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Contacto
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    {cliente.telefono_principal && (
                      <div>
                        <span className="font-medium">Tel. Principal:</span> {cliente.telefono_principal}
                      </div>
                    )}
                    {cliente.telefono_secundario && (
                      <div>
                        <span className="font-medium">Tel. Secundario:</span> {cliente.telefono_secundario}
                      </div>
                    )}
                    {cliente.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="h-3 w-3" />
                        {cliente.email}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Dirección */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Dirección
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm">
                    {cliente.direccion_calle || cliente.direccion_numero ? (
                      <div className="space-y-1">
                        <div>
                          {cliente.direccion_calle} {cliente.direccion_numero}
                          {cliente.direccion_piso && `, Piso ${cliente.direccion_piso}`}
                          {cliente.direccion_depto && `, Depto ${cliente.direccion_depto}`}
                        </div>
                        {cliente.direccion_localidad && <div>{cliente.direccion_localidad}</div>}
                        {cliente.direccion_provincia && <div>{cliente.direccion_provincia}</div>}
                        {cliente.direccion_codigo_postal && <div>CP: {cliente.direccion_codigo_postal}</div>}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No especificada</p>
                    )}
                  </CardContent>
                </Card>

                {/* Información Laboral */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Briefcase className="h-4 w-4" />
                      Información Laboral
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    {cliente.profesion && (
                      <div>
                        <span className="font-medium">Profesión:</span> {cliente.profesion}
                      </div>
                    )}
                    {cliente.empresa && (
                      <div>
                        <span className="font-medium">Empresa:</span> {cliente.empresa}
                      </div>
                    )}
                    {cliente.cargo && (
                      <div>
                        <span className="font-medium">Cargo:</span> {cliente.cargo}
                      </div>
                    )}
                    {!cliente.profesion && !cliente.empresa && !cliente.cargo && (
                      <p className="text-muted-foreground">No especificada</p>
                    )}
                  </CardContent>
                </Card>

                {/* Preferencias */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      Preferencias
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    {cliente.tipo_propiedad_interes && (
                      <div>
                        <span className="font-medium">Tipo de Propiedad:</span> {cliente.tipo_propiedad_interes}
                      </div>
                    )}
                    {cliente.zona_interes && (
                      <div>
                        <span className="font-medium">Zona de Interés:</span> {cliente.zona_interes}
                      </div>
                    )}
                    {(cliente.presupuesto_min || cliente.presupuesto_max) && (
                      <div>
                        <span className="font-medium">Presupuesto:</span>{" "}
                        {cliente.presupuesto_min && `$${cliente.presupuesto_min.toLocaleString()}`}
                        {cliente.presupuesto_min && cliente.presupuesto_max && " - "}
                        {cliente.presupuesto_max && `$${cliente.presupuesto_max.toLocaleString()}`}
                      </div>
                    )}
                    {!cliente.tipo_propiedad_interes && !cliente.zona_interes && !cliente.presupuesto_min && (
                      <p className="text-muted-foreground">No especificadas</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Notas */}
              {cliente.notas && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Notas
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm whitespace-pre-wrap">{cliente.notas}</p>
                  </CardContent>
                </Card>
              )}

              {/* Datos Personales */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Datos Personales</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4 text-sm">
                  {cliente.fecha_nacimiento && (
                    <div>
                      <span className="font-medium">Fecha de Nacimiento:</span> {formatDate(cliente.fecha_nacimiento)}
                    </div>
                  )}
                  {cliente.dni && (
                    <div>
                      <span className="font-medium">DNI:</span> {cliente.dni}
                    </div>
                  )}
                  {cliente.cuit_cuil && (
                    <div>
                      <span className="font-medium">CUIT/CUIL:</span> {cliente.cuit_cuil}
                    </div>
                  )}
                  <div>
                    <span className="font-medium">Estado:</span>{" "}
                    <Badge variant="outline">{cliente.estado || "activo"}</Badge>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contactos" className="space-y-4 mt-4">
              <div className="flex justify-end">
                <Button size="sm" onClick={() => setIsContactoDialogOpen(true)}>
                  Nuevo Contacto
                </Button>
              </div>

              {contactos.length === 0 ? (
                <Card>
                  <CardContent className="py-8">
                    <p className="text-center text-muted-foreground">No hay contactos registrados</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {contactos.map((contacto) => (
                    <Card key={contacto.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Badge>{contacto.tipo}</Badge>
                              {contacto.completado && <Badge variant="outline">Completado</Badge>}
                            </div>
                            <div className="text-sm">
                              <span className="font-medium">Programado:</span> {formatDate(contacto.fecha_programada)}
                            </div>
                            {contacto.fecha_contacto && (
                              <div className="text-sm">
                                <span className="font-medium">Realizado:</span> {formatDate(contacto.fecha_contacto)}
                              </div>
                            )}
                            {contacto.notas && <p className="text-sm text-muted-foreground">{contacto.notas}</p>}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      <ContactoDialog open={isContactoDialogOpen} onOpenChange={handleContactoDialogClose} />
    </>
  )
}
