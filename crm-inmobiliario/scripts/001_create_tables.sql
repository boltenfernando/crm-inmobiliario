-- Crear tabla de clientes con todos los campos especificados
CREATE TABLE IF NOT EXISTS public.clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Datos personales básicos
  nombre TEXT NOT NULL,
  apellido TEXT NOT NULL,
  fecha_nacimiento DATE,
  dni TEXT,
  cuit_cuil TEXT,
  
  -- Contacto
  telefono_principal TEXT,
  telefono_secundario TEXT,
  email TEXT,
  
  -- Dirección
  direccion_calle TEXT,
  direccion_numero TEXT,
  direccion_piso TEXT,
  direccion_depto TEXT,
  direccion_localidad TEXT,
  direccion_provincia TEXT,
  direccion_codigo_postal TEXT,
  
  -- Información laboral
  profesion TEXT,
  empresa TEXT,
  cargo TEXT,
  
  -- Categorización
  categoria TEXT CHECK (categoria IN ('A+', 'A', 'B', 'C', 'D')),
  
  -- Preferencias inmobiliarias
  tipo_propiedad_interes TEXT, -- Casa, Departamento, Terreno, etc.
  zona_interes TEXT,
  presupuesto_min DECIMAL(12, 2),
  presupuesto_max DECIMAL(12, 2),
  
  -- Notas y observaciones
  notas TEXT,
  
  -- Estado del cliente
  estado TEXT DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo', 'potencial'))
);

-- Crear tabla de próximos contactos
CREATE TABLE IF NOT EXISTS public.proximos_contactos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  fecha_contacto DATE NOT NULL,
  motivo TEXT,
  notas TEXT,
  completado BOOLEAN DEFAULT FALSE,
  fecha_completado TIMESTAMP WITH TIME ZONE
);

-- Crear tabla de recordatorios (cumpleaños y días festivos de profesiones)
CREATE TABLE IF NOT EXISTS public.recordatorios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  tipo TEXT NOT NULL CHECK (tipo IN ('cumpleanos', 'dia_profesion')),
  fecha DATE NOT NULL,
  titulo TEXT NOT NULL,
  descripcion TEXT,
  notificado BOOLEAN DEFAULT FALSE
);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_clientes_user_id ON public.clientes(user_id);
CREATE INDEX IF NOT EXISTS idx_clientes_categoria ON public.clientes(categoria);
CREATE INDEX IF NOT EXISTS idx_clientes_estado ON public.clientes(estado);
CREATE INDEX IF NOT EXISTS idx_proximos_contactos_user_id ON public.proximos_contactos(user_id);
CREATE INDEX IF NOT EXISTS idx_proximos_contactos_fecha ON public.proximos_contactos(fecha_contacto);
CREATE INDEX IF NOT EXISTS idx_proximos_contactos_completado ON public.proximos_contactos(completado);
CREATE INDEX IF NOT EXISTS idx_recordatorios_user_id ON public.recordatorios(user_id);
CREATE INDEX IF NOT EXISTS idx_recordatorios_fecha ON public.recordatorios(fecha);
CREATE INDEX IF NOT EXISTS idx_recordatorios_tipo ON public.recordatorios(tipo);

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar updated_at en clientes
CREATE TRIGGER update_clientes_updated_at
  BEFORE UPDATE ON public.clientes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
