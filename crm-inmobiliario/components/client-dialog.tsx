"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Cliente } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface ClientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cliente: Cliente | null
}

export function ClientDialog({ open, onOpenChange, cliente }: ClientDialogProps) {
  const [formData, setFormData] = useState<Partial<Cliente>>({
    nombre: "",
    apellido: "",
    estado: "activo",
  })
  const [isLoading, setIsLoading] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    if (cliente) {
      setFormData(cliente)
    } else {
      setFormData({
        nombre: "",
        apellido: "",
        estado: "activo",
      })
    }
  }, [cliente])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const dataToSave = {
      ...formData,
      user_id: user.id,
    }

    let error
    if (cliente) {
      const { error: updateError } = await supabase.from("clientes").update(dataToSave).eq("id", cliente.id)
      error = updateError
    } else {
      const { error: insertError } = await supabase.from("clientes").insert([dataToSave])
      error = insertError
    }

    if (error) {
      console.error("Error guardando cliente:", error)
    } else {
      onOpenChange(false)
    }

    setIsLoading(false)
  }

  const handleChange = (field: keyof Cliente, value: string | number | undefined) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{cliente ? "Editar Cliente" : "Nuevo Cliente"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <Tabs defaultValue="personal" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="personal">Personal</TabsTrigger>
              <TabsTrigger value="contacto">Contacto</TabsTrigger>
              <TabsTrigger value="laboral">Laboral</TabsTrigger>
              <TabsTrigger value="preferencias">Preferencias</TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nombre">Nombre *</Label>
                  <Input
                    id="nombre"
                    required
                    value={formData.nombre || ""}
                    onChange={(e) => handleChange("nombre", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="apellido">Apellido *</Label>
                  <Input
                    id="apellido"
                    required
                    value={formData.apellido || ""}
                    onChange={(e) => handleChange("apellido", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fecha_nacimiento">Fecha de Nacimiento</Label>
                  <Input
                    id="fecha_nacimiento"
                    type="date"
                    value={formData.fecha_nacimiento || ""}
                    onChange={(e) => handleChange("fecha_nacimiento", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="dni">DNI</Label>
                  <Input id="dni" value={formData.dni || ""} onChange={(e) => handleChange("dni", e.target.value)} />
                </div>
              </div>

              <div>
                <Label htmlFor="cuit_cuil">CUIT/CUIL</Label>
                <Input
                  id="cuit_cuil"
                  value={formData.cuit_cuil || ""}
                  onChange={(e) => handleChange("cuit_cuil", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="categoria">Categoría</Label>
                  <Select value={formData.categoria || ""} onValueChange={(value) => handleChange("categoria", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A">A</SelectItem>
                      <SelectItem value="B">B</SelectItem>
                      <SelectItem value="C">C</SelectItem>
                      <SelectItem value="D">D</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="estado">Estado</Label>
                  <Select value={formData.estado || "activo"} onValueChange={(value) => handleChange("estado", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="activo">Activo</SelectItem>
                      <SelectItem value="inactivo">Inactivo</SelectItem>
                      <SelectItem value="potencial">Potencial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contacto" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="telefono_principal">Teléfono Principal</Label>
                  <Input
                    id="telefono_principal"
                    value={formData.telefono_principal || ""}
                    onChange={(e) => handleChange("telefono_principal", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="telefono_secundario">Teléfono Secundario</Label>
                  <Input
                    id="telefono_secundario"
                    value={formData.telefono_secundario || ""}
                    onChange={(e) => handleChange("telefono_secundario", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => handleChange("email", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="direccion_calle">Calle</Label>
                  <Input
                    id="direccion_calle"
                    value={formData.direccion_calle || ""}
                    onChange={(e) => handleChange("direccion_calle", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="direccion_numero">Número</Label>
                  <Input
                    id="direccion_numero"
                    value={formData.direccion_numero || ""}
                    onChange={(e) => handleChange("direccion_numero", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="direccion_piso">Piso</Label>
                  <Input
                    id="direccion_piso"
                    value={formData.direccion_piso || ""}
                    onChange={(e) => handleChange("direccion_piso", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="direccion_depto">Depto</Label>
                  <Input
                    id="direccion_depto"
                    value={formData.direccion_depto || ""}
                    onChange={(e) => handleChange("direccion_depto", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="direccion_localidad">Localidad</Label>
                  <Input
                    id="direccion_localidad"
                    value={formData.direccion_localidad || ""}
                    onChange={(e) => handleChange("direccion_localidad", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="direccion_provincia">Provincia</Label>
                  <Input
                    id="direccion_provincia"
                    value={formData.direccion_provincia || ""}
                    onChange={(e) => handleChange("direccion_provincia", e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="direccion_codigo_postal">Código Postal</Label>
                <Input
                  id="direccion_codigo_postal"
                  value={formData.direccion_codigo_postal || ""}
                  onChange={(e) => handleChange("direccion_codigo_postal", e.target.value)}
                />
              </div>
            </TabsContent>

            <TabsContent value="laboral" className="space-y-4 mt-4">
              <div>
                <Label htmlFor="profesion">Profesión</Label>
                <Input
                  id="profesion"
                  value={formData.profesion || ""}
                  onChange={(e) => handleChange("profesion", e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="empresa">Empresa</Label>
                <Input
                  id="empresa"
                  value={formData.empresa || ""}
                  onChange={(e) => handleChange("empresa", e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="cargo">Cargo</Label>
                <Input
                  id="cargo"
                  value={formData.cargo || ""}
                  onChange={(e) => handleChange("cargo", e.target.value)}
                />
              </div>
            </TabsContent>

            <TabsContent value="preferencias" className="space-y-4 mt-4">
              <div>
                <Label htmlFor="tipo_propiedad_interes">Tipo de Propiedad de Interés</Label>
                <Input
                  id="tipo_propiedad_interes"
                  placeholder="Ej: Casa, Departamento, Terreno"
                  value={formData.tipo_propiedad_interes || ""}
                  onChange={(e) => handleChange("tipo_propiedad_interes", e.target.value)}
                />
              </div>

              <div>
                <Label htmlFor="zona_interes">Zona de Interés</Label>
                <Input
                  id="zona_interes"
                  value={formData.zona_interes || ""}
                  onChange={(e) => handleChange("zona_interes", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="presupuesto_min">Presupuesto Mínimo</Label>
                  <Input
                    id="presupuesto_min"
                    type="number"
                    value={formData.presupuesto_min || ""}
                    onChange={(e) =>
                      handleChange("presupuesto_min", e.target.value ? Number(e.target.value) : undefined)
                    }
                  />
                </div>
                <div>
                  <Label htmlFor="presupuesto_max">Presupuesto Máximo</Label>
                  <Input
                    id="presupuesto_max"
                    type="number"
                    value={formData.presupuesto_max || ""}
                    onChange={(e) =>
                      handleChange("presupuesto_max", e.target.value ? Number(e.target.value) : undefined)
                    }
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="notas">Notas</Label>
                <Textarea
                  id="notas"
                  rows={4}
                  value={formData.notas || ""}
                  onChange={(e) => handleChange("notas", e.target.value)}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
