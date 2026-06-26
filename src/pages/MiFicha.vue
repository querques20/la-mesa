<script>
import BaseH1 from '../components/BaseH1.vue';
import ContratoCard from '../components/ContratoCard.vue';
import { subscribeToUserStateChanges } from '../services/auth';
import { traerContratosDeOperativo } from '../services/contratos';

export default {
    name: 'MiFicha',
    components: { BaseH1, ContratoCard, },
    data() {
        return {
            user: {
                id: null,
                email: null,
                alias: null,
                lealtad: null,
                bio: null,
                avatar_url: null,
            },
            contratos: [],
            contratosCargados: false,
        };
    },
    mounted() {
        subscribeToUserStateChanges(async userData => {
            this.user = userData;

            // cuando ya tengo el id, traigo sus contratos (una sola vez).
            if(userData.id && !this.contratosCargados) {
                this.contratosCargados = true;
                this.contratos = await traerContratosDeOperativo(userData.id);
            }
        });
    },
}
</script>

<template>
    <div class="flex items-center gap-4 mb-6">
        <BaseH1>Mi ficha</BaseH1>
        <RouterLink to="/mi-ficha/editar" class="text-sm text-amber-400 hover:underline">Editar</RouterLink>
        <RouterLink to="/mi-ficha/foto" class="text-sm text-amber-400 hover:underline">Editar foto</RouterLink>
    </div>

    <article class="card flex flex-col sm:flex-row gap-6">
        <img
            v-if="user.avatar_url"
            :src="user.avatar_url"
            alt="Foto de perfil"
            class="w-28 h-28 rounded object-cover"
        >
        <div v-else class="w-28 h-28 rounded bg-zinc-800 grid place-items-center text-zinc-600 text-xs">
            sin foto
        </div>

        <dl>
            <dt class="text-xs uppercase tracking-wider text-zinc-500">Alias</dt>
            <dd class="mb-3 text-lg text-amber-400">@{{ user.alias }}</dd>

            <dt class="text-xs uppercase tracking-wider text-zinc-500">Email</dt>
            <dd class="mb-3">{{ user.email }}</dd>

            <dt class="text-xs uppercase tracking-wider text-zinc-500">Lealtad</dt>
            <dd class="mb-3">{{ user.lealtad ?? '—' }}</dd>

            <dt class="text-xs uppercase tracking-wider text-zinc-500">Contratos publicados</dt>
            <dd class="mb-3 text-amber-400">{{ contratos.length }}</dd>

            <dt class="text-xs uppercase tracking-wider text-zinc-500">Bio</dt>
            <dd class="whitespace-pre-line">{{ user.bio ?? '—' }}</dd>
        </dl>
    </article>

    <section class="mt-8">
        <h2 class="h2">Mis contratos</h2>
        <ol v-if="contratos.length" class="flex flex-col gap-4">
            <li v-for="contrato in contratos" :key="contrato.id">
                <ContratoCard :contrato="contrato" ocultar-autor />
            </li>
        </ol>
        <p v-else class="text-zinc-500">Todavía no publicaste contratos.</p>
    </section>
</template>
