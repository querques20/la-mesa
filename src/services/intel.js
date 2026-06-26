// los comentarios de cada contrato, con su tiempo real.
import supabase from "./supabase";

/**
 * @param {{contrato_id: number, operativo_id: string, cuerpo: string}} data
 */
export async function enviarIntel(data) {
    const { error } = await supabase
        .from('intel')
        .insert(data);

    if(error) {
        console.error("[intel enviarIntel] Error al enviar el intel: ", error);
        throw new Error(error.message);
    }
}

/**
 * Trae el intel de un contrato, con el alias del autor.
 * @param {number} contratoId
 * @returns {Promise<object[]>}
 */
export async function traerIntelDeContrato(contratoId) {
    const { data, error } = await supabase
        .from('intel')
        .select('*, operativos ( alias )')
        .eq('contrato_id', contratoId)
        .order('created_at', { ascending: true });

    if(error) {
        console.error("[intel traerIntelDeContrato] Error al traer el intel: ", error);
        throw new Error(error.message);
    }

    return data;
}

/**
 * @param {number} id
 */
export async function eliminarIntel(id) {
    const { error } = await supabase
        .from('intel')
        .delete()
        .eq('id', id);

    if(error) {
        console.error("[intel eliminarIntel] Error al eliminar el intel: ", error);
        throw new Error(error.message);
    }
}

/**
 * Escucha en vivo el intel de un contrato puntual (uso un filtro para
 * escuchar solo ese).
 * @param {number} contratoId
 * @param {(payload: object) => void} callback
 * @returns {() => void} Función para cortar la suscripción.
 */
export function suscribirseAIntel(contratoId, callback) {
    const canal = supabase.channel(`intel:${contratoId}`);

    canal.on(
        'postgres_changes',
        {
            event: '*',
            schema: 'public',
            table: 'intel',
            filter: 'contrato_id=eq.' + contratoId,
        },
        payload => callback(payload)
    );

    canal.subscribe();

    return () => {
        canal.unsubscribe();
    };
}
