<script>
import BaseH1 from '../components/BaseH1.vue';
import { updateCurrentUserPhoto } from '../services/auth';

export default {
    name: 'EditarFoto',
    components: { BaseH1, },
    data() {
        return {
            foto: {
                file: null,
                preview: null,
            },
            subiendo: false,
            mensaje: '',
            mensajeOk: false,
        };
    },
    methods: {
        handleFileChange(ev) {
            this.foto.file = ev.target.files[0];

            // suelto el preview anterior para no acumular memoria.
            if(this.foto.preview) {
                URL.revokeObjectURL(this.foto.preview);
                this.foto.preview = null;
            }

            if(!this.foto.file) return;

            this.foto.preview = URL.createObjectURL(this.foto.file);
        },

        async handleSubmit() {
            if(!this.foto.file) return;

            this.subiendo = true;
            this.mensaje = '';
            try {
                await updateCurrentUserPhoto(this.foto.file);
                this.mensaje = 'Foto actualizada.';
                this.mensajeOk = true;
            } catch (error) {
                this.mensaje = error.message;
                this.mensajeOk = false;
            }
            this.subiendo = false;
        },
    },
    unmounted() {
        // limpio el object URL al salir, sino queda colgado en memoria.
        if(this.foto.preview) {
            URL.revokeObjectURL(this.foto.preview);
        }
    },
}
</script>

<template>
    <BaseH1>Editar foto</BaseH1>

    <form action="#" @submit.prevent="handleSubmit" class="card flex flex-col sm:flex-row gap-6 max-w-2xl">
        <div class="flex-1 flex flex-col gap-4">
            <div>
                <label for="foto" class="block mb-1 text-sm text-zinc-400">Nueva foto</label>
                <input type="file" id="foto" accept="image/*" class="input" @change="handleFileChange">
            </div>

            <p v-if="mensaje" role="status" class="text-sm" :class="mensajeOk ? 'text-emerald-400' : 'text-red-400'">
                {{ mensaje }}
            </p>

            <button type="submit" class="btn" :disabled="subiendo || !foto.file">
                {{ subiendo ? 'Subiendo...' : 'Actualizar foto' }}
            </button>
        </div>

        <div class="flex-1">
            <p class="mb-1 text-sm text-zinc-400">Vista previa</p>
            <img
                v-if="foto.preview"
                :src="foto.preview"
                alt="Vista previa de la foto"
                class="w-40 h-40 rounded object-cover"
            >
            <div v-else class="w-40 h-40 rounded bg-zinc-800 grid place-items-center text-zinc-600 text-xs">
                sin imagen
            </div>
        </div>
    </form>
</template>
