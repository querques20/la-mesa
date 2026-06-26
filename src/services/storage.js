// storage = los archivos. subir, borrar y sacar la url pública.
import supabase from "./supabase";

/**
 * @param {File} file
 * @param {string} filename
 * @param {string} bucket
 */
export async function subirArchivo(file, filename, bucket) {
    const { error } = await supabase
        .storage
        .from(bucket)
        .upload(filename, file);

    if(error) {
        console.error("[storage subirArchivo] Error al subir el archivo: ", error);
        throw new Error(error.message);
    }
}

/**
 * @param {string} filename
 * @param {string} bucket
 */
export async function borrarArchivo(filename, bucket) {
    const { error } = await supabase
        .storage
        .from(bucket)
        .remove([filename]);

    if(error) {
        console.error("[storage borrarArchivo] Error al borrar el archivo: ", error);
        throw new Error(error.message);
    }
}

/**
 * @param {string} filename
 * @param {string} bucket
 * @returns {string}
 */
export function urlPublica(filename, bucket) {
    const { data } = supabase
        .storage
        .from(bucket)
        .getPublicUrl(filename);

    return data.publicUrl;
}
