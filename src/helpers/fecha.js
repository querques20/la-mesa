// formateo de fechas, compartido entre las tarjetas y el detalle del contrato.

/**
 * Fecha en ISO válido para el atributo datetime: Supabase trae
 * microsegundos y el HTML solo acepta hasta milisegundos.
 * @param {string} iso
 * @returns {string}
 */
export function fechaISO(iso) {
    return new Date(iso).toISOString();
}

/**
 * @param {string} iso
 * @returns {string}
 */
export function formatearFecha(iso) {
    return new Date(iso).toLocaleString('es-AR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
