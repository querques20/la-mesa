<script>
import { fechaISO, formatearFecha } from '../helpers/fecha';

export default {
    name: 'ContratoCard',
    props: {
        contrato: {
            type: Object,
            required: true,
        },
        // en true oculta el autor (lo uso en las fichas: la del operativo y la mía).
        ocultarAutor: {
            type: Boolean,
            default: false,
        },
    },
    methods: { fechaISO, formatearFecha },
}
</script>

<template>
    <article class="card relative">
        <span class="absolute top-4 right-4 font-mono-tech text-[10px] tracking-wider text-amber-500/40">
            EXP. #{{ String(contrato.id).padStart(4, '0') }}
        </span>

        <header class="flex items-center gap-2 mb-3 pr-20 text-sm">
            <template v-if="!ocultarAutor && contrato.operativos">
                <img
                    v-if="contrato.operativos.avatar_url"
                    :src="contrato.operativos.avatar_url"
                    alt=""
                    class="w-7 h-7 rounded-full object-cover"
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

        <h3 class="text-lg font-semibold text-zinc-100 mb-1">
            <RouterLink :to="`/contrato/${contrato.id}`" class="hover:text-amber-400">{{ contrato.objetivo }}</RouterLink>
        </h3>
        <p class="text-zinc-300 whitespace-pre-line">{{ contrato.briefing }}</p>

        <div v-if="contrato.imagen_url" class="mt-3 aspect-video rounded overflow-hidden bg-zinc-800">
            <img
                :src="contrato.imagen_url"
                alt="Dossier del contrato"
                loading="lazy"
                class="w-full h-full object-cover"
            >
        </div>

        <footer v-if="contrato.zona" class="mt-3 text-xs text-zinc-500">
            Zona: <span class="text-amber-400/80">{{ contrato.zona }}</span>
        </footer>
    </article>
</template>
