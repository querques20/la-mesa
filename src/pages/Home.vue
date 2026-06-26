<script>
import BaseH1 from '../components/BaseH1.vue';
import ContratoCard from '../components/ContratoCard.vue';
import { traerContratos, suscribirseAContratos } from '../services/contratos';
import { subscribeToUserStateChanges } from '../services/auth';

// guardo el unsubscribe del tablón para cortarlo al salir.
let cancelarSuscripcion = () => {};

export default {
    name: 'Home',
    components: { BaseH1, ContratoCard, },
    data() {
        return {
            contratos: [],
            cargando: true,
            hayUsuario: false,
        };
    },
    methods: {
        async cargar() {
            this.contratos = await traerContratos();
        },
    },
    async mounted() {
        subscribeToUserStateChanges(userData => this.hayUsuario = userData.id !== null);

        // cuando supabase avisa que cambió algo, recargo el tablón.
        cancelarSuscripcion = suscribirseAContratos(() => this.cargar());

        try {
            await this.cargar();
        } catch (error) {
            // si falla, lo dejo vacío.
        }
        this.cargando = false;
    },
    unmounted() {
        cancelarSuscripcion();
    },
}
</script>

<template>
    <div class="flex items-center justify-between gap-4 mb-6">
        <BaseH1>Tablón de contratos</BaseH1>
        <RouterLink v-if="hayUsuario" to="/contrato/nuevo" class="btn shrink-0">Publicar contrato</RouterLink>
    </div>

    <h2 class="sr-only">Listado de contratos</h2>

    <p v-if="cargando" class="text-zinc-500">Cargando contratos...</p>

    <ol v-else-if="contratos.length" class="flex flex-col gap-4">
        <li v-for="contrato in contratos" :key="contrato.id">
            <ContratoCard :contrato="contrato" />
        </li>
    </ol>

    <p v-else class="text-zinc-500">Todavía no hay contratos publicados. Sé el primero.</p>
</template>
