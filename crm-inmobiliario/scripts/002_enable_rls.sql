-- Habilitar Row Level Security en todas las tablas
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proximos_contactos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recordatorios ENABLE ROW LEVEL SECURITY;

-- Políticas para la tabla clientes
CREATE POLICY "Los usuarios pueden ver sus propios clientes"
  ON public.clientes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden insertar sus propios clientes"
  ON public.clientes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden actualizar sus propios clientes"
  ON public.clientes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden eliminar sus propios clientes"
  ON public.clientes FOR DELETE
  USING (auth.uid() = user_id);

-- Políticas para la tabla proximos_contactos
CREATE POLICY "Los usuarios pueden ver sus propios contactos"
  ON public.proximos_contactos FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden insertar sus propios contactos"
  ON public.proximos_contactos FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden actualizar sus propios contactos"
  ON public.proximos_contactos FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden eliminar sus propios contactos"
  ON public.proximos_contactos FOR DELETE
  USING (auth.uid() = user_id);

-- Políticas para la tabla recordatorios
CREATE POLICY "Los usuarios pueden ver sus propios recordatorios"
  ON public.recordatorios FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden insertar sus propios recordatorios"
  ON public.recordatorios FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden actualizar sus propios recordatorios"
  ON public.recordatorios FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden eliminar sus propios recordatorios"
  ON public.recordatorios FOR DELETE
  USING (auth.uid() = user_id);
