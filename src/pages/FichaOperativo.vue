<script>
import BaseH1 from '../components/BaseH1.vue';
import ContratoCard from '../components/ContratoCard.vue';
import { traerOperativoPorId } from '../services/operativos';
import { traerContratosDeOperativo } from '../services/contratos';

export default {
    name: 'FichaOperativo',
    components: { BaseH1, ContratoCard, },
    data() {
        return {
            operativo: null,
            contratos: [],
            loading: true,
        };
    },
    methods: {
        async cargar() {
            this.loading = true;
            try {
                this.operativo = await traerOperativoPorId(this.$route.params.id);
                if(this.operativo) {
                    this.contratos = await traerContratosDeOperativo(this.operativo.id);
                }
            } catch (error) {
                this.operativo = null;
            }
            this.loading = false;
        },
    },
    mounted() {
        this.cargar();
    },
    watch: {
        // si paso de una ficha a otra, recargo.
        '$route.params.id'() {
            this.cargar();
        },
    },
}
</script>

<template>
    <p v-if="loading" class="text-zinc-500">Cargando ficha...</p>

    <p v-else-if="!operativo" class="text-zinc-500">No se encontró ese operativo.</p>

    <section v-else>
        <BaseH1>@{{ operativo.alias }}</BaseH1>

        <article class="card flex flex-col sm:flex-row gap-6">
            <img
                v-if="operativo.avatar_url"
                :src="operativo.avatar_url"
                alt="Foto de perfil"
                class="w-28 h-28 rounded object-cover"
            >
            <div v-else class="w-28 h-28 rounded bg-zinc-800 grid place-items-center text-zinc-600 text-xs">
                sin foto
            </div>

            <dl>
                <dt class="text-xs uppercase tracking-wider text-zinc-500">Lealtad</dt>
                <dd class="mb-3">{{ operativo.lealtad ?? '—' }}</dd>

                <dt class="text-xs uppercase tracking-wider text-zinc-500">Contratos publicados</dt>
                <dd class="mb-3 text-amber-400">{{ contratos.length }}</dd>

                <dt class="text-xs uppercase tracking-wider text-zinc-500">Bio</dt>
                <dd class="whitespace-pre-line">{{ operativo.bio ?? '—' }}</dd>
            </dl>
        </article>

        <section class="mt-8">
            <h2 class="h2">Contratos de @{{ operativo.alias }}</h2>
            <ol v-if="contratos.length" class="flex flex-col gap-4">
                <li v-for="contrato in contratos" :key="contrato.id">
                    <ContratoCard :contrato="contrato" ocultar-autor />
                </li>
            </ol>
            <p v-else class="text-zinc-500">Este operativo todavía no publicó contratos.</p>
        </section>
    </section>
</template>
