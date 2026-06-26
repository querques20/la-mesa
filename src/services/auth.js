// auth: login/registro/logout y el estado del usuario logueado.
// uso un observer para que toda la app se entere cuando cambia.
import supabase from "./supabase";
import { crearOperativo, traerOperativoPorId, actualizarOperativo } from "./operativos";
import { subirArchivo, borrarArchivo, urlPublica } from "./storage";

// los datos del usuario logueado; cuando cambian, aviso a los suscriptos.
let userData = {
    id: null,
    email: null,
    alias: null,
    lealtad: null,
    bio: null,
    avatar_url: null,
    profileLoading: false,
    profileFullyLoaded: false,
};

// los callbacks que se suscribieron.
let observers = [];

// cuando cambia la sesión actualizo userData y aviso a todos.
supabase.auth.onAuthStateChange((event, session) => {
    if(session) {
        userData = {
            ...userData,
            id: session.user.id,
            email: session.user.email,
        };

        // de paso traigo el resto del perfil, una sola vez.
        if(!userData.profileLoading && !userData.profileFullyLoaded) {
            userData.profileLoading = true;

            traerOperativoPorId(userData.id)
                .then(operativo => {
                    if(operativo) {
                        userData = {
                            ...userData,
                            alias: operativo.alias,
                            lealtad: operativo.lealtad,
                            bio: operativo.bio,
                            avatar_url: operativo.avatar_url,
                            profileFullyLoaded: true,
                        };
                        notifyAll();
                    }
                });
        }
    } else {
        userData = {
            id: null,
            email: null,
            alias: null,
            lealtad: null,
            bio: null,
            avatar_url: null,
            profileLoading: false,
            profileFullyLoaded: false,
        };
    }

    notifyAll();
});

/**
 * @param {{email: string, password: string, alias: string}} data
 * @returns {Promise<import("@supabase/supabase-js").User>}
 */
export async function register({ email, password, alias }) {
    const { data, error } = await supabase.auth.signUp({ email, password });

    if(error) {
        console.error("[auth register] Error al crear la cuenta: ", error);
        throw new Error(error.message);
    }

    // ya con la cuenta creada, le armo su operativo (el perfil).
    await crearOperativo({ id: data.user.id, email, alias });

    return data.user;
}

/**
 * @param {{email: string, password: string}} credentials
 * @returns {Promise<import("@supabase/supabase-js").User>}
 */
export async function login({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if(error) {
        console.error("[auth login] Error al ingresar: ", error);
        throw new Error(error.message);
    }

    return data.user;
}

export async function logout() {
    const { error } = await supabase.auth.signOut();

    if(error) {
        console.error("[auth logout] Error al cerrar sesión: ", error);
        throw new Error(error.message);
    }
}

/**
 * @param {{alias?: string, lealtad?: string|null, bio?: string|null}} data
 */
export async function updateCurrentUserProfile(data) {
    await actualizarOperativo(userData.id, data);

    userData = { ...userData, ...data };
    notifyAll();
}

/**
 * @param {string} newPassword
 */
export async function updateCurrentUserPassword(newPassword) {
    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if(error) {
        console.error("[auth updateCurrentUserPassword] Error al cambiar la contraseña: ", error);
        throw new Error(error.message);
    }
}

/**
 * Sube la foto nueva, guarda la url en el operativo y borra la anterior.
 * @param {File} file
 */
export async function updateCurrentUserPhoto(file) {
    // nombre único dentro de la carpeta del usuario: <userId>/<uuid>.jpg
    const nombre = `${userData.id}/${crypto.randomUUID()}.jpg`;

    await subirArchivo(file, nombre, 'avatares');

    const avatar_url = urlPublica(nombre, 'avatares');
    await actualizarOperativo(userData.id, { avatar_url });

    // borro la foto vieja si había; si falla, no es grave.
    if(userData.avatar_url) {
        const anterior = userData.avatar_url.split('/').slice(-2).join('/');
        try {
            await borrarArchivo(anterior, 'avatares');
        } catch (error) {
            // quedó la vieja dando vueltas, pero la nueva ya está.
        }
    }

    userData = { ...userData, avatar_url };
    notifyAll();
}

/**
 * Registra un observer que corre ya con los datos actuales y después
 * cada vez que cambian.
 * @param {(userData: object) => void} observer
 */
export function subscribeToUserStateChanges(observer) {
    observers.push(observer);
    notify(observer);
}

/**
 * @param {(userData: object) => void} observer
 */
function notify(observer) {
    // le paso una copia, así nadie me toca el original desde afuera.
    observer({ ...userData });
}

function notifyAll() {
    observers.forEach(observer => notify(observer));
}
