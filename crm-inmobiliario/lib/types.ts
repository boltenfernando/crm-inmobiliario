export interface Cliente {
  id: string
  created_at: string
  updated_at: string
  user_id: string
  nombre: string
  apellido: string
  fecha_nacimiento?: string
  dni?: string
  cuit_cuil?: string
  telefono_principal?: string
  telefono_secundario?: string
  email?: string
  direccion_calle?: string
  direccion_numero?: string
  direccion_piso?: string
  direccion_depto?: string
  direccion_localidad?: string
  direccion_provincia?: string
  direccion_codigo_postal?: string
  profesion?: string
  empresa?: string
  cargo?: string
  categoria?: "A+" | "A" | "B" | "C" | "D"
  tipo_propiedad_interes?: string
  zona_interes?: string
  presupuesto_min?: number
  presupuesto_max?: number
  notas?: string
  estado: "activo" | "inactivo" | "potencial"
}

export interface ProximoContacto {
  id: string
  created_at: string
  cliente_id: string
  user_id: string
  fecha_contacto: string
  motivo?: string
  notas?: string
  completado: boolean
  fecha_completado?: string
}

export interface Recordatorio {
  id: string
  created_at: string
  cliente_id: string
  user_id: string
  tipo: "cumpleanos" | "dia_profesion"
  fecha: string
  titulo: string
  descripcion?: string
  notificado: boolean
}

export interface RecordatorioProximo extends Recordatorio {
  nombre_cliente: string
  dias_restantes: number
}

export interface ContactoPendiente extends ProximoContacto {
  nombre_cliente: string
  dias_restantes: number
}
