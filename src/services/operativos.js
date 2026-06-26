// acá manejo los perfiles de los usuarios.
import supabase from "./supabase";

/**
 * @param {{id: string, email: string, alias: string}} data
 */
export async function crearOperativo(data) {
    const { error } = await supabase
        .from('operativos')
        .insert(data);

    if(error) {
        console.error("[operativos crearOperativo] Error al crear el operativo: ", error);
        throw new Error(error.message);
    }
}

/**
 * @param {string} id
 * @returns {Promise<{id: string, email: string, alias: string, lealtad: string|null, bio: string|null, avatar_url: string|null, created_at: string}|null>}
 */
export async function traerOperativoPorId(id) {
    const { data, error } = await supabase
        .from('operativos')
        .select()
        .eq('id', id);

    if(error) {
        console.error("[operativos traerOperativoPorId] Error al traer el operativo: ", error);
        throw new Error(error.message);
    }

    // busco por id (la PK), así que viene uno solo o ninguno.
    return data[0] ?? null;
}

/**
 * @param {string} id
 * @param {{alias?: string, lealtad?: string|null, bio?: string|null, avatar_url?: string|null}} data
 */
export async function actualizarOperativo(id, data) {
    const { error } = await supabase
        .from('operativos')
        .update(data)
        .eq('id', id);

    if(error) {
        console.error("[operativos actualizarOperativo] Error al actualizar el operativo: ", error);
        throw new Error(error.message);
    }
}
