<script>
import BaseH1 from '../components/BaseH1.vue';
import { register } from '../services/auth';

export default {
    name: 'Register',
    components: { BaseH1, },
    data() {
        return {
            datos: {
                email: '',
                password: '',
                alias: '',
            },
            loading: false,
            error: '',
        };
    },
    methods: {
        async handleSubmit() {
            if(this.loading) return;

            this.loading = true;
            this.error = '';

            try {
                await register({
                    email: this.datos.email,
                    password: this.datos.password,
                    alias: this.datos.alias,
                });
                this.$router.push('/');
            } catch (error) {
                this.error = error.message;
            }

            this.loading = false;
        },
    },
}
</script>

<template>
    <BaseH1>Alta de operativo</BaseH1>

    <form action="#" @submit.prevent="handleSubmit" class="card max-w-md flex flex-col gap-4">
        <div>
            <label for="alias" class="block mb-1 text-sm text-zinc-400">Alias (nombre en clave)</label>
            <input
                type="text"
                id="alias"
                class="input"
                required
                v-model="datos.alias"
            >
        </div>
        <div>
            <label for="email" class="block mb-1 text-sm text-zinc-400">Email</label>
            <input
                type="email"
                id="email"
                class="input"
                required
                autocomplete="email"
                v-model="datos.email"
            >
        </div>
        <div>
            <label for="password" class="block mb-1 text-sm text-zinc-400">Contraseña</label>
            <input
                type="password"
                id="password"
                class="input"
                required
                minlength="6"
                autocomplete="new-password"
                v-model="datos.password"
            >
            <p class="mt-1 text-xs text-zinc-500">Mínimo 6 caracteres.</p>
        </div>

        <p v-if="error" role="alert" class="text-sm text-red-400">{{ error }}</p>

        <button type="submit" class="btn" :disabled="loading">
            {{ loading ? 'Creando...' : 'Crear cuenta' }}
        </button>
    </form>
</template>
