<script>
import BaseH1 from '../components/BaseH1.vue';
import { login } from '../services/auth';

export default {
    name: 'Login',
    components: { BaseH1, },
    data() {
        return {
            credenciales: {
                email: '',
                password: '',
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
                await login({
                    email: this.credenciales.email,
                    password: this.credenciales.password,
                });
                this.$router.push('/');
            } catch (error) {
                this.error = 'No pudimos ingresar. Revisá el email y la contraseña.';
            }

            this.loading = false;
        },
    },
}
</script>

<template>
    <BaseH1>Ingresar</BaseH1>

    <form action="#" @submit.prevent="handleSubmit" class="card max-w-md flex flex-col gap-4">
        <div>
            <label for="email" class="block mb-1 text-sm text-zinc-400">Email</label>
            <input
                type="email"
                id="email"
                class="input"
                required
                autocomplete="email"
                v-model="credenciales.email"
            >
        </div>
        <div>
            <label for="password" class="block mb-1 text-sm text-zinc-400">Contraseña</label>
            <input
                type="password"
                id="password"
                class="input"
                required
                autocomplete="current-password"
                v-model="credenciales.password"
            >
        </div>

        <p v-if="error" role="alert" class="text-sm text-red-400">{{ error }}</p>

        <button type="submit" class="btn" :disabled="loading">
            {{ loading ? 'Ingresando...' : 'Ingresar' }}
        </button>
    </form>
</template>
