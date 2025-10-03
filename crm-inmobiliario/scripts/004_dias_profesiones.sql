-- Tabla para almacenar los días festivos de profesiones
CREATE TABLE IF NOT EXISTS public.dias_profesiones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profesion TEXT NOT NULL UNIQUE,
  mes INTEGER NOT NULL CHECK (mes BETWEEN 1 AND 12),
  dia INTEGER NOT NULL CHECK (dia BETWEEN 1 AND 31),
  descripcion TEXT
);

-- Insertar algunos días de profesiones comunes en Argentina
INSERT INTO public.dias_profesiones (profesion, mes, dia, descripcion) VALUES
  ('Arquitecto', 10, 1, 'Día del Arquitecto'),
  ('Abogado', 8, 29, 'Día del Abogado'),
  ('Médico', 12, 3, 'Día del Médico'),
  ('Ingeniero', 6, 6, 'Día del Ingeniero'),
  ('Contador', 6, 13, 'Día del Contador'),
  ('Docente', 9, 11, 'Día del Maestro'),
  ('Enfermero', 11, 21, 'Día de la Enfermería'),
  ('Psicólogo', 10, 13, 'Día del Psicólogo'),
  ('Farmacéutico', 9, 15, 'Día del Farmacéutico'),
  ('Veterinario', 8, 6, 'Día del Veterinario'),
  ('Odontólogo', 10, 3, 'Día del Odontólogo'),
  ('Economista', 6, 25, 'Día del Economista'),
  ('Periodista', 6, 7, 'Día del Periodista'),
  ('Trabajador Social', 7, 2, 'Día del Trabajador Social'),
  ('Nutricionista', 8, 11, 'Día del Nutricionista')
ON CONFLICT (profesion) DO NOTHING;

-- Función para generar recordatorios de días de profesión automáticamente
CREATE OR REPLACE FUNCTION generar_recordatorio_profesion()
RETURNS TRIGGER AS $$
DECLARE
  dia_profesion RECORD;
  fecha_recordatorio DATE;
BEGIN
  -- Si el cliente tiene profesión, buscar si existe un día festivo para esa profesión
  IF NEW.profesion IS NOT NULL THEN
    SELECT * INTO dia_profesion
    FROM public.dias_profesiones
    WHERE LOWER(profesion) = LOWER(NEW.profesion);
    
    IF FOUND THEN
      -- Calcular la fecha del próximo día de la profesión
      fecha_recordatorio := make_date(
        EXTRACT(YEAR FROM CURRENT_DATE)::INTEGER,
        dia_profesion.mes,
        dia_profesion.dia
      );
      
      -- Si la fecha ya pasó este año, usar el próximo año
      IF fecha_recordatorio < CURRENT_DATE THEN
        fecha_recordatorio := make_date(
          EXTRACT(YEAR FROM CURRENT_DATE)::INTEGER + 1,
          dia_profesion.mes,
          dia_profesion.dia
        );
      END IF;
      
      -- Insertar o actualizar el recordatorio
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
        'dia_profesion',
        fecha_recordatorio,
        dia_profesion.descripcion || ' - ' || NEW.nombre || ' ' || NEW.apellido,
        'Recordatorio del día de la profesión'
      )
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para generar recordatorios de días de profesión al crear/actualizar cliente
CREATE TRIGGER trigger_generar_recordatorio_profesion
  AFTER INSERT OR UPDATE OF profesion ON public.clientes
  FOR EACH ROW
  EXECUTE FUNCTION generar_recordatorio_profesion();
