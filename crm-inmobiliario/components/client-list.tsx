"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Cliente } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react"
import { ClientDialog } from "@/components/client-dialog"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ClientDetailDialog } from "@/components/client-detail-dialog"

export function ClientList() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [filteredClientes, setFilteredClientes] = useState<Cliente[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null)
  const [deleteClienteId, setDeleteClienteId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false)
  const [detailCliente, setDetailCliente] = useState<Cliente | null>(null)

  const supabase = createClient()

  const loadClientes = async () => {
    setIsLoading(true)
    const { data, error } = await supabase.from("clientes").select("*").order("apellido", { ascending: true })

    if (error) {
      console.error("Error cargando clientes:", error)
    } else {
      setClientes(data || [])
      setFilteredClientes(data || [])
    }
    setIsLoading(false)
  }

  useEffect(() => {
    loadClientes()
  }, [])

  useEffect(() => {
    const filtered = clientes.filter(
      (cliente) =>
        cliente.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cliente.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cliente.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cliente.telefono_principal?.includes(searchTerm),
    )
    setFilteredClientes(filtered)
  }, [searchTerm, clientes])

  const handleEdit = (cliente: Cliente) => {
    setSelectedCliente(cliente)
    setIsDialogOpen(true)
  }

  const handleViewDetail = (cliente: Cliente) => {
    setDetailCliente(cliente)
    setIsDetailDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteClienteId) return

    const { error } = await supabase.from("clientes").delete().eq("id", deleteClienteId)

    if (error) {
      console.error("Error eliminando cliente:", error)
    } else {
      await loadClientes()
      setDeleteClienteId(null)
    }
  }

  const handleDialogClose = () => {
    setIsDialogOpen(false)
    setSelectedCliente(null)
    loadClientes()
  }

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

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Clientes</CardTitle>
            <Button
              onClick={() => {
                setSelectedCliente(null)
                setIsDialogOpen(true)
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Cliente
            </Button>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, email o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-center text-muted-foreground py-8">Cargando clientes...</p>
          ) : filteredClientes.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {searchTerm ? "No se encontraron clientes" : "No hay clientes registrados"}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredClientes.map((cliente) => (
                <div
                  key={cliente.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">
                        {cliente.apellido}, {cliente.nombre}
                      </h3>
                      {cliente.categoria && (
                        <Badge className={getCategoriaColor(cliente.categoria)}>{cliente.categoria}</Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      {cliente.email && <p>{cliente.email}</p>}
                      {cliente.telefono_principal && <p>{cliente.telefono_principal}</p>}
                      {cliente.zona_interes && <p>Zona de interés: {cliente.zona_interes}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleViewDetail(cliente)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(cliente)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setDeleteClienteId(cliente.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ClientDialog open={isDialogOpen} onOpenChange={handleDialogClose} cliente={selectedCliente} />

      <ClientDetailDialog
        open={isDetailDialogOpen}
        onOpenChange={setIsDetailDialogOpen}
        cliente={detailCliente}
        onEdit={(cliente) => {
          setIsDetailDialogOpen(false)
          handleEdit(cliente)
        }}
      />

      <AlertDialog open={!!deleteClienteId} onOpenChange={() => setDeleteClienteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará el cliente y todos sus datos asociados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
