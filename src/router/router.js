import { createRouter, createWebHistory } from "vue-router";
import { subscribeToUserStateChanges } from "../services/auth";

import Home from "../pages/Home.vue";
import Login from "../pages/Login.vue";
import Register from "../pages/Register.vue";
import NuevoContrato from "../pages/NuevoContrato.vue";
import ContratoDetalle from "../pages/ContratoDetalle.vue";
import EditarContrato from "../pages/EditarContrato.vue";
import MiFicha from "../pages/MiFicha.vue";
import EditarFicha from "../pages/EditarFicha.vue";
import EditarFoto from "../pages/EditarFoto.vue";
import FichaOperativo from "../pages/FichaOperativo.vue";

const routes = [
    { path: '/',                 component: Home, },
    { path: '/ingresar',         component: Login, },
    { path: '/crear-cuenta',     component: Register, },
    { path: '/contrato/nuevo',       component: NuevoContrato,   meta: { requiresAuth: true }, },
    { path: '/contrato/:id',         component: ContratoDetalle, },
    { path: '/contrato/:id/editar',  component: EditarContrato,  meta: { requiresAuth: true }, },
    { path: '/operativo/:id',        component: FichaOperativo, },
    { path: '/mi-ficha',         component: MiFicha,     meta: { requiresAuth: true }, },
    { path: '/mi-ficha/editar',  component: EditarFicha, meta: { requiresAuth: true }, },
    { path: '/mi-ficha/foto',    component: EditarFoto,  meta: { requiresAuth: true }, },
];

const router = createRouter({
    routes,
    history: createWebHistory(),
});

// engancho el usuario al observer de auth, así el guard sabe si hay sesión.
let user = {
    id: null,
};
subscribeToUserStateChanges(userData => user = userData);

// guard: las rutas con requiresAuth piden estar logueado.
router.beforeEach((to) => {
    if(to.meta.requiresAuth && user.id === null) {
        return '/ingresar';
    }
});

export default router;
