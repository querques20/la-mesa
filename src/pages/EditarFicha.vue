<script>
import BaseH1 from '../components/BaseH1.vue';
import { subscribeToUserStateChanges, updateCurrentUserProfile, updateCurrentUserPassword } from '../services/auth';

export default {
    name: 'EditarFicha',
    components: { BaseH1, },
    data() {
        return {
            ficha: {
                alias: '',
                lealtad: '',
                bio: '',
            },
            nuevaPassword: '',
            guardandoFicha: false,
            guardandoPassword: false,
            mensajeFicha: '',
            mensajeFichaOk: false,
            mensajePassword: '',
            mensajePasswordOk: false,
        };
    },
    methods: {
        async handleFichaSubmit() {
            this.guardandoFicha = true;
            this.mensajeFicha = '';
            try {
                await updateCurrentUserProfile({
                    alias: this.ficha.alias,
                    lealtad: this.ficha.lealtad || null,
                    bio: this.ficha.bio || null,
                });
                this.mensajeFicha = 'Ficha actualizada.';
                this.mensajeFichaOk = true;
            } catch (error) {
                this.mensajeFicha = error.message;
                this.mensajeFichaOk = false;
            }
            this.guardandoFicha = false;
        },

        async handlePasswordSubmit() {
            this.guardandoPassword = true;
            this.mensajePassword = '';
            try {
                await updateCurrentUserPassword(this.nuevaPassword);
                this.nuevaPassword = '';
                this.mensajePassword = 'Contraseña actualizada.';
                this.mensajePasswordOk = true;
            } catch (error) {
                this.mensajePassword = error.message;
                this.mensajePasswordOk = false;
            }
            this.guardandoPassword = false;
        },
    },
    mounted() {
        subscribeToUserStateChanges(userData => {
            this.ficha.alias = userData.alias ?? '';
            this.ficha.lealtad = userData.lealtad ?? '';
            this.ficha.bio = userData.bio ?? '';
        });
    },
}
</script>

<template>
    <BaseH1>Editar ficha</BaseH1>

    <div class="grid gap-6 md:grid-cols-2">
        <form action="#" @submit.prevent="handleFichaSubmit" class="card flex flex-col gap-4">
            <h2 class="font-semibold text-amber-400">Datos</h2>

            <div>
                <label for="alias" class="block mb-1 text-sm text-zinc-400">Alias</label>
                <input type="text" id="alias" class="input" required v-model="ficha.alias">
            </div>
            <div>
                <label for="lealtad" class="block mb-1 text-sm text-zinc-400">Lealtad</label>
                <input
                    type="text"
                    id="lealtad"
                    class="input"
                    v-model="ficha.lealtad"
                    placeholder="Alta Mesa, Continental, Independiente..."
                >
            </div>
            <div>
                <label for="bio" class="block mb-1 text-sm text-zinc-400">Bio</label>
                <textarea id="bio" rows="4" class="input" v-model="ficha.bio"></textarea>
            </div>

            <p v-if="mensajeFicha" role="status" class="text-sm" :class="mensajeFichaOk ? 'text-emerald-400' : 'text-red-400'">
                {{ mensajeFicha }}
            </p>

            <button type="submit" class="btn" :disabled="guardandoFicha">
                {{ guardandoFicha ? 'Guardando...' : 'Guardar' }}
            </button>
        </form>

        <form action="#" @submit.prevent="handlePasswordSubmit" class="card flex flex-col gap-4">
            <h2 class="font-semibold text-amber-400">Contraseña</h2>

            <div>
                <label for="password" class="block mb-1 text-sm text-zinc-400">Nueva contraseña</label>
                <input
                    type="password"
                    id="password"
                    class="input"
                    required
                    minlength="6"
                    autocomplete="new-password"
                    v-model="nuevaPassword"
                >
                <p class="mt-1 text-xs text-zinc-500">Mínimo 6 caracteres.</p>
            </div>

            <p v-if="mensajePassword" role="status" class="text-sm" :class="mensajePasswordOk ? 'text-emerald-400' : 'text-red-400'">
                {{ mensajePassword }}
            </p>

            <button type="submit" class="btn" :disabled="guardandoPassword">
                {{ guardandoPassword ? 'Actualizando...' : 'Actualizar contraseña' }}
            </button>
        </form>
    </div>
</template>
