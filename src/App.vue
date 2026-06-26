<script>
import { logout, subscribeToUserStateChanges } from './services/auth';

export default {
    name: 'App',
    data() {
        return {
            user: {
                id: null,
                email: null,
                alias: null,
            },
        };
    },
    methods: {
        handleLogout() {
            logout();
            this.$router.push('/ingresar');
        },
    },
    mounted() {
        subscribeToUserStateChanges(userData => this.user = userData);
    },
}
</script>

<template>
    <header class="border-b border-amber-900/40 bg-zinc-900">
        <nav class="max-w-5xl mx-auto flex items-center gap-6 p-4">
            <RouterLink to="/" class="font-stencil text-2xl tracking-[0.15em] text-amber-400">LA MESA</RouterLink>
            <ul class="flex items-center gap-4 ml-auto text-sm">
                <li><RouterLink to="/" class="hover:text-amber-400">Tablón</RouterLink></li>
                <template v-if="user.id">
                    <li><RouterLink to="/mi-ficha" class="hover:text-amber-400">Mi ficha</RouterLink></li>
                    <li class="text-amber-400">@{{ user.alias ?? user.email }}</li>
                    <li>
                        <form action="#" @submit.prevent="handleLogout">
                            <button type="submit" class="hover:text-amber-400">Salir</button>
                        </form>
                    </li>
                </template>
                <template v-else>
                    <li><RouterLink to="/ingresar" class="hover:text-amber-400">Ingresar</RouterLink></li>
                    <li><RouterLink to="/crear-cuenta" class="hover:text-amber-400">Crear cuenta</RouterLink></li>
                </template>
            </ul>
        </nav>
    </header>

    <main class="max-w-5xl mx-auto p-6">
        <RouterView />
    </main>
</template>
