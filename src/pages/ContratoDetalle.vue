<script>
import BaseH1 from '../components/BaseH1.vue';
import { traerContratoPorId, eliminarContrato } from '../services/contratos';
import { traerIntelDeContrato, enviarIntel, eliminarIntel, suscribirseAIntel } from '../services/intel';
import { subscribeToUserStateChanges } from '../services/auth';
import { fechaISO, formatearFecha } from '../helpers/fecha';

// me guardo la función para cortar la suscripción del intel cuando me voy.
let cancelarIntel = () => {};

export default {
    name: 'ContratoDetalle',
    components: { BaseH1, },
    data() {
        return {
            contrato: null,
            loading: true,
            userId: null,
            eliminando: false,
            intel: [],
            nuevoIntel: '',
            enviandoIntel: false,
        };
    },
    computed: {
        contratoId() {
            return Number(this.$route.params.id);
        },
        esAutor() {
            return this.contrato !== null && this.userId === this.contrato.operativo_id;
        },
    },
    methods: {
        fechaISO,
        formatearFecha,

        async cargar() {
            this.loading = true;
            try {
                this.contrato = await traerContratoPorId(this.contratoId);
            } catch (error) {
                this.contrato = null;
            }
            this.loading = false;
        },

        async cargarIntel() {
            this.intel = await traerIntelDeContrato(this.contratoId);
        },

        suscribir() {
            cancelarIntel();
            cancelarIntel = suscribirseAIntel(this.contratoId, () => this.cargarIntel());
        },

        async handleEliminar() {
            if(!confirm('¿Seguro que querés eliminar este contrato?')) return;

            this.eliminando = true;
            try {
                await eliminarContrato(this.contrato.id);
                this.$router.push('/');
            } catch (error) {
                this.eliminando = false;
            }
        },

        async handleEnviarIntel() {
            if(this.enviandoIntel || !this.nuevoIntel.trim()) return;

            this.enviandoIntel = true;
            try {
                await enviarIntel({
                    contrato_id: this.contratoId,
                    operativo_id: this.userId,
                    cuerpo: this.nuevoIntel,
                });
                this.nuevoIntel = '';
                await this.cargarIntel();
            } catch (error) {
                // si falla, el service ya lo logueó; no corto la pantalla.
            }
            this.enviandoIntel = false;
        },

        async handleEliminarIntel(id) {
            try {
                await eliminarIntel(id);
                await this.cargarIntel();
            } catch (error) {
                // si falla, lo dejo pasar.
            }
        },
    },
    async mounted() {
        subscribeToUserStateChanges(userData => this.userId = userData.id);
        await this.cargar();
        await this.cargarIntel();
        this.suscribir();
    },
    unmounted() {
        cancelarIntel();
    },
    watch: {
        '$route.params.id'() {
            this.cargar();
            this.cargarIntel();
            this.suscribir();
        },
    },
}
</script>

<template>
    <p v-if="loading" class="text-zinc-500">Cargando contrato...</p>

    <p v-else-if="!contrato" class="text-zinc-500">No se encontró ese contrato.</p>

    <article v-else>
        <header class="flex items-center gap-2 mb-4 text-sm">
            <template v-if="contrato.operativos">
                <img
                    v-if="contrato.operativos.avatar_url"
                    :src="contrato.operativos.avatar_url"
                    alt=""
                    class="w-8 h-8 rounded-full object-cover"
                >
                <RouterLink :to="`/operativo/${contrato.operativo_id}`" class="text-amber-400 hover:underline">
                    @{{ contrato.operativos.alias }}
                </RouterLink>
                <span class="text-zinc-600">·</span>
            </template>
            <time :datetime="fechaISO(contrato.created_at)" class="font-mono-tech text-xs text-zinc-500">
                {{ formatearFecha(contrato.created_at) }}
            </time>
        </header>

        <BaseH1>{{ contrato.objetivo }}</BaseH1>
        <p class="text-zinc-300 whitespace-pre-line">{{ contrato.briefing }}</p>

        <div v-if="contrato.imagen_url" class="mt-4 h-96 rounded overflow-hidden bg-zinc-800 flex items-center justify-center">
            <img
                :src="contrato.imagen_url"
                alt="Dossier del contrato"
                class="max-h-full max-w-full object-contain"
            >
        </div>

        <p v-if="contrato.zona" class="mt-4 text-sm text-zinc-500">
            Zona: <span class="text-amber-400/80">{{ contrato.zona }}</span>
        </p>
        <p v-if="contrato.updated_at" class="mt-1 text-xs text-zinc-600">(editado)</p>

        <div v-if="esAutor" class="mt-6 flex gap-3">
            <RouterLink :to="`/contrato/${contrato.id}/editar`" class="btn">Editar</RouterLink>
            <button
                type="button"
                @click="handleEliminar"
                :disabled="eliminando"
                class="px-4 py-2 rounded border border-red-700 text-red-400 hover:bg-red-900/30 disabled:opacity-50"
            >
                {{ eliminando ? 'Eliminando...' : 'Eliminar' }}
            </button>
        </div>

        <!-- intel (comentarios) -->
        <section class="mt-10">
            <h2 class="h2">Intel ({{ intel.length }})</h2>

            <form v-if="userId" action="#" @submit.prevent="handleEnviarIntel" class="mb-6 flex flex-col gap-2">
                <label for="intel" class="sr-only">Aportar intel</label>
                <textarea
                    id="intel"
                    rows="3"
                    class="input"
                    v-model="nuevoIntel"
                    placeholder="Aportá intel sobre este contrato..."
                ></textarea>
                <button type="submit" class="btn self-start" :disabled="enviandoIntel || !nuevoIntel.trim()">
                    {{ enviandoIntel ? 'Enviando...' : 'Enviar intel' }}
                </button>
            </form>
            <p v-else class="mb-6 text-sm text-zinc-500">
                <RouterLink to="/ingresar" class="text-amber-400 hover:underline">Ingresá</RouterLink> para aportar intel.
            </p>

            <ol v-if="intel.length" class="flex flex-col gap-3">
                <li v-for="item in intel" :key="item.id" class="p-3 rounded border border-zinc-800 bg-zinc-900/40">
                    <div class="flex items-center gap-2 mb-1 text-sm">
                        <RouterLink
                            v-if="item.operativos"
                            :to="`/operativo/${item.operativo_id}`"
                            class="text-amber-400 hover:underline"
                        >
                            @{{ item.operativos.alias }}
                        </RouterLink>
                        <time :datetime="fechaISO(item.created_at)" class="font-mono-tech text-xs text-zinc-500">
                            {{ formatearFecha(item.created_at) }}
                        </time>
                        <button
                            v-if="userId === item.operativo_id"
                            type="button"
                            @click="handleEliminarIntel(item.id)"
                            class="ml-auto text-xs text-red-400 hover:underline"
                        >
                            Eliminar
                        </button>
                    </div>
                    <p class="text-zinc-300 whitespace-pre-line">{{ item.cuerpo }}</p>
                </li>
            </ol>
            <p v-else class="text-zinc-500">Todavía no hay intel sobre este contrato.</p>
        </section>
    </article>
</template>
