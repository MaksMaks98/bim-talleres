const formato = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'America/Argentina/La_Rioja',
});

export const formatearFecha = (iso) => `${formato.format(new Date(iso))} (hora de Argentina)`;

// El campo datetime-local no tiene zona: se toma como hora de Argentina (UTC-3, sin horario de verano).
export const aIsoArgentina = (local) => (local ? new Date(`${local}-03:00`).toISOString() : '');

const corto = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', timeZone: 'America/Argentina/La_Rioja' });

export function diaYMes(iso) {
  const partes = corto.formatToParts(new Date(iso));
  const valor = (tipo) => partes.find((parte) => parte.type === tipo).value;
  return { dia: valor('day'), mes: valor('month').replace('.', '') };
}

// El camino inverso, para completar el campo al editar.
export const aLocalArgentina = (iso) => new Date(new Date(iso).getTime() - 3 * 3600000).toISOString().slice(0, 16);
