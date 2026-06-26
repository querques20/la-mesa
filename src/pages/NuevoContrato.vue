<script>
import BaseH1 from '../components/BaseH1.vue';
import { subscribeToUserStateChanges } from '../services/auth';
import { crearContrato } from '../services/contratos';
import { subirArchivo, urlPublica } from '../services/storage';

export default {
    name: 'NuevoContrato',
    components: { BaseH1, },
    data() {
        return {
            userId: null,
            contrato: {
                objetivo: '',
                briefing: '',
                zona: '',
            },
            imagen: {
                file: null,
                preview: null,
            },
            guardando: false,
            error: '',
        };
    },
    methods: {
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
                // si cargó imagen, la subo al bucket "dossiers" y me guardo la url.
                let imagen_url = null;
                if(this.imagen.file) {
                    const nombre = `${this.userId}/${crypto.randomUUID()}.jpg`;
                    await subirArchivo(this.imagen.file, nombre, 'dossiers');
                    imagen_url = urlPublica(nombre, 'dossiers');
                }

                await crearContrato({
                    operativo_id: this.userId,
                    objetivo: this.contrato.objetivo,
                    briefing: this.contrato.briefing,
                    zona: this.contrato.zona || null,
                    imagen_url,
                });

                this.$router.push('/');
            } catch (error) {
                this.error = error.message;
            }
            this.guardando = false;
        },
    },
    mounted() {
        subscribeToUserStateChanges(userData => this.userId = userData.id);
    },
    unmounted() {
        if(this.imagen.preview) {
            URL.revokeObjectURL(this.imagen.preview);
        }
    },
}
</script>

<template>
    <BaseH1>Nuevo contrato</BaseH1>

    <form action="#" @submit.prevent="handleSubmit" class="card max-w-2xl flex flex-col gap-4">
        <div>
            <label for="objetivo" class="block mb-1 text-sm text-zinc-400">Objetivo</label>
            <input
                type="text"
                id="objetivo"
                class="input"
                required
                v-model="contrato.objetivo"
                placeholder="Nombre en clave del objetivo"
            >
        </div>

        <div>
            <label for="briefing" class="block mb-1 text-sm text-zinc-400">Briefing</label>
            <textarea
                id="briefing"
                rows="5"
                class="input"
                required
                v-model="contrato.briefing"
                placeholder="Detalles del encargo..."
            ></textarea>
        </div>

        <div>
            <label for="zona" class="block mb-1 text-sm text-zinc-400">Zona (opcional)</label>
            <input
                type="text"
                id="zona"
                class="input"
                v-model="contrato.zona"
                placeholder="Continental NY, Roma, Osaka..."
            >
        </div>

        <div>
            <label for="imagen" class="block mb-1 text-sm text-zinc-400">Dossier / imagen (opcional)</label>
            <input type="file" id="imagen" accept="image/*" class="input" @change="handleFileChange">
            <img
                v-if="imagen.preview"
                :src="imagen.preview"
                alt="Vista previa del dossier"
                class="mt-3 max-h-60 rounded object-cover"
            >
        </div>

        <p v-if="error" role="alert" class="text-sm text-red-400">{{ error }}</p>

        <button type="submit" class="btn" :disabled="guardando">
            {{ guardando ? 'Publicando...' : 'Publicar contrato' }}
        </button>
    </form>
</template>
