<script>
import BaseH1 from '../components/BaseH1.vue';
import { subscribeToUserStateChanges } from '../services/auth';
import { traerContratoPorId, editarContrato } from '../services/contratos';
import { subirArchivo, urlPublica } from '../services/storage';

export default {
    name: 'EditarContrato',
    components: { BaseH1, },
    data() {
        return {
            id: null,
            userId: null,
            contrato: {
                objetivo: '',
                briefing: '',
                zona: '',
            },
            imagenActual: null,
            imagen: {
                file: null,
                preview: null,
            },
            loading: true,
            guardando: false,
            error: '',
        };
    },
    methods: {
        async cargar() {
            const c = await traerContratoPorId(Number(this.$route.params.id));
            if(c) {
                this.id = c.id;
                this.contrato.objetivo = c.objetivo;
                this.contrato.briefing = c.briefing;
                this.contrato.zona = c.zona ?? '';
                this.imagenActual = c.imagen_url;
            }
            this.loading = false;
        },

        handleFileChange(ev) {
            this.imagen.file = ev.target.files[0];

            if(this.imagen.preview) {
                URL.revokeObjectURL(this.imagen.preview);
                this.imagen.preview = null;
            }

            if(!this.imagen.file) return;

            this.imagen.preview = URL.createObjectURL(this.imagen.file);
        },

        async handleSubmit() {
            if(this.guardando) return;

            this.guardando = true;
            this.error = '';
            try {
                const cambios = {
                    objetivo: this.contrato.objetivo,
                    briefing: this.contrato.briefing,
                    zona: this.contrato.zona || null,
                };

                // si elegí una imagen nueva, la subo y reemplazo la url.
                if(this.imagen.file) {
                    const nombre = `${this.userId}/${crypto.randomUUID()}.jpg`;
                    await subirArchivo(this.imagen.file, nombre, 'dossiers');
                    cambios.imagen_url = urlPublica(nombre, 'dossiers');
                }

                await editarContrato(this.id, cambios);
                this.$router.push(`/contrato/${this.id}`);
            } catch (error) {
                this.error = error.message;
            }
            this.guardando = false;
        },
    },
    mounted() {
        subscribeToUserStateChanges(userData => this.userId = userData.id);
        this.cargar();
    },
    unmounted() {
        if(this.imagen.preview) {
            URL.revokeObjectURL(this.imagen.preview);
        }
    },
}
</script>

<template>
    <p v-if="loading" class="text-zinc-500">Cargando...</p>

    <div v-else>
        <BaseH1>Editar contrato</BaseH1>

        <form action="#" @submit.prevent="handleSubmit" class="card max-w-2xl flex flex-col gap-4">
            <div>
                <label for="objetivo" class="block mb-1 text-sm text-zinc-400">Objetivo</label>
                <input type="text" id="objetivo" class="input" required v-model="contrato.objetivo">
            </div>

            <div>
                <label for="briefing" class="block mb-1 text-sm text-zinc-400">Briefing</label>
                <textarea id="briefing" rows="5" class="input" required v-model="contrato.briefing"></textarea>
            </div>

            <div>
                <label for="zona" class="block mb-1 text-sm text-zinc-400">Zona (opcional)</label>
                <input type="text" id="zona" class="input" v-model="contrato.zona">
            </div>

            <div>
                <label for="imagen" class="block mb-1 text-sm text-zinc-400">Dossier / imagen (opcional)</label>
                <input type="file" id="imagen" accept="image/*" class="input" @change="handleFileChange">
                <img
                    v-if="imagen.preview"
                    :src="imagen.preview"
                    alt="Vista previa del nuevo dossier"
                    class="mt-3 max-h-60 rounded object-cover"
                >
                <img
                    v-else-if="imagenActual"
                    :src="imagenActual"
                    alt="Dossier actual"
                    class="mt-3 max-h-60 rounded object-cover"
                >
            </div>

            <p v-if="error" role="alert" class="text-sm text-red-400">{{ error }}</p>

            <button type="submit" class="btn" :disabled="guardando">
                {{ guardando ? 'Guardando...' : 'Guardar cambios' }}
            </button>
        </form>
    </div>
</template>
