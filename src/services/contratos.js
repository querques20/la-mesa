// el tablón: alta, baja y edición de contratos + la escucha en vivo.
import supabase from "./supabase";

/**
 * @param {{operativo_id: string, objetivo: string, briefing: string, zona?: string|null, imagen_url?: string|null}} data
 * @returns {Promise<{id: number}>}
 */
export async function crearContrato(data) {
    const { data: filas, error } = await supabase
        .from('contratos')
        .insert(data)
        .select();

    if(error) {
        console.error("[contratos crearContrato] Error al crear el contrato: ", error);
        throw new Error(error.message);
    }

    return filas[0];
}

/**
 * Trae todos los contratos para el tablón, con el alias y avatar del autor.
 * @returns {Promise<object[]>}
 */
export async function traerContratos() {
    const { data, error } = await supabase
        .from('contratos')
        .select('*, operativos ( alias, avatar_url )')
        .order('created_at', { ascending: false });

    if(error) {
        console.error("[contratos traerContratos] Error al traer los contratos: ", error);
        throw new Error(error.message);
    }

    return data;
}

/**
 * @param {string} operativoId
 * @returns {Promise<object[]>}
 */
export async function traerContratosDeOperativo(operativoId) {
    const { data, error } = await supabase
        .from('contratos')
        .select()
        .eq('operativo_id', operativoId)
        .order('created_at', { ascending: false });

    if(error) {
        console.error("[contratos traerContratosDeOperativo] Error al traer los contratos del operativo: ", error);
        throw new Error(error.message);
    }

    return data;
}

/**
 * @param {number} id
 * @returns {Promise<object|null>}
 */
export async function traerContratoPorId(id) {
    const { data, error } = await supabase
        .from('contratos')
        .select('*, operativos ( alias, avatar_url )')
        .eq('id', id);

    if(error) {
        console.error("[contratos traerContratoPorId] Error al traer el contrato: ", error);
        throw new Error(error.message);
    }

    return data[0] ?? null;
}

/**
 * @param {number} id
 * @param {{objetivo?: string, briefing?: string, zona?: string|null, imagen_url?: string|null}} data
 */
export async function editarContrato(id, data) {
    const { error } = await supabase
        .from('contratos')
        .update({ ...data, updated_at: new Date().toISOString() })
        .eq('id', id);

    if(error) {
        console.error("[contratos editarContrato] Error al editar el contrato: ", error);
        throw new Error(error.message);
    }
}

/**
 * @param {number} id
 */
export async function eliminarContrato(id) {
    const { error } = await supabase
        .from('contratos')
        .delete()
        .eq('id', id);

    if(error) {
        console.error("[contratos eliminarContrato] Error al eliminar el contrato: ", error);
        throw new Error(error.message);
    }
}

/**
 * Escucha en vivo cualquier cambio del tablón (alta, edición o borrado).
 * El callback recibe el payload del evento.
 * @param {(payload: object) => void} callback
 * @returns {() => void} Función para cortar la suscripción.
 */
export function suscribirseAContratos(callback) {
    const canal = supabase.channel('tablon_contratos');

    canal.on(
        'postgres_changes',
        {
            event: '*',
            schema: 'public',
            table: 'contratos',
        },
        payload => callback(payload)
    );

    canal.subscribe();

    return () => {
        canal.unsubscribe();
    };
}
