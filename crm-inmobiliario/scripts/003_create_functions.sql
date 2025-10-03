-- Función para generar recordatorios de cumpleaños automáticamente
CREATE OR REPLACE FUNCTION generar_recordatorio_cumpleanos()
RETURNS TRIGGER AS $$
BEGIN
  -- Si el cliente tiene fecha de nacimiento, crear recordatorio
  IF NEW.fecha_nacimiento IS NOT NULL THEN
    INSERT INTO public.recordatorios (
      cliente_id,
      user_id,
      tipo,
      fecha,
      titulo,
      descripcion
    ) VALUES (
      NEW.id,
      NEW.user_id,
      'cumpleanos',
      NEW.fecha_nacimiento,
      'Cumpleaños de ' || NEW.nombre || ' ' || NEW.apellido,
      'Recordatorio de cumpleaños'
    )
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para generar recordatorios de cumpleaños al crear/actualizar cliente
CREATE TRIGGER trigger_generar_recordatorio_cumpleanos
  AFTER INSERT OR UPDATE OF fecha_nacimiento ON public.clientes
  FOR EACH ROW
  EXECUTE FUNCTION generar_recordatorio_cumpleanos();

-- Función para obtener recordatorios próximos (7 días de anticipación)
CREATE OR REPLACE FUNCTION obtener_recordatorios_proximos(dias_anticipacion INTEGER DEFAULT 7)
RETURNS TABLE (
  id UUID,
  cliente_id UUID,
  tipo TEXT,
  fecha DATE,
  titulo TEXT,
  descripcion TEXT,
  nombre_cliente TEXT,
  dias_restantes INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.id,
    r.cliente_id,
    r.tipo,
    r.fecha,
    r.titulo,
    r.descripcion,
    c.nombre || ' ' || c.apellido AS nombre_cliente,
    (DATE_PART('day', r.fecha - CURRENT_DATE))::INTEGER AS dias_restantes
  FROM public.recordatorios r
  JOIN public.clientes c ON r.cliente_id = c.id
  WHERE r.user_id = auth.uid()
    AND r.notificado = FALSE
    AND r.fecha BETWEEN CURRENT_DATE AND (CURRENT_DATE + dias_anticipacion)
  ORDER BY r.fecha ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para obtener próximos contactos pendientes
CREATE OR REPLACE FUNCTION obtener_contactos_pendientes()
RETURNS TABLE (
  id UUID,
  cliente_id UUID,
  fecha_contacto DATE,
  motivo TEXT,
  notas TEXT,
  nombre_cliente TEXT,
  dias_restantes INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    pc.id,
    pc.cliente_id,
    pc.fecha_contacto,
    pc.motivo,
    pc.notas,
    c.nombre || ' ' || c.apellido AS nombre_cliente,
    (DATE_PART('day', pc.fecha_contacto - CURRENT_DATE))::INTEGER AS dias_restantes
  FROM public.proximos_contactos pc
  JOIN public.clientes c ON pc.cliente_id = c.id
  WHERE pc.user_id = auth.uid()
    AND pc.completado = FALSE
    AND pc.fecha_contacto >= CURRENT_DATE
  ORDER BY pc.fecha_contacto ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
