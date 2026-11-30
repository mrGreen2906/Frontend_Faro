import { createRouter, createWebHistory } from 'vue-router'

// meta.nav = mostra la barra in basso; meta.float = mostra selettore lingua e pulsante accessibilità
// alias .html = i vecchi indirizzi (es. il link nella email di verifica) continuano a funzionare
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', alias: '/index.html', component: () => import('../views/HomeView.vue'), meta: { nav: true } },
    { path: '/login', name: 'login', alias: '/login.html', component: () => import('../views/LoginView.vue'), meta: { float: true } },
    { path: '/register', name: 'register', alias: '/register.html', component: () => import('../views/RegisterView.vue'), meta: { float: true } },
    { path: '/verify-email', name: 'verify', alias: '/verify-email.html', component: () => import('../views/VerifyEmailView.vue') },
    { path: '/benvenuto', name: 'welcome', alias: '/benvenuto.html', component: () => import('../views/WelcomeView.vue') },
    // Schermate non ancora fatte: segnaposto, così la barra in basso non porta a pagine vuote
    { path: '/tandem', name: 'tandem', component: () => import('../views/SoonView.vue'), meta: { nav: true } },
    { path: '/profile', name: 'profile', component: () => import('../views/SoonView.vue'), meta: { nav: true } },
    { path: '/route', name: 'route', component: () => import('../views/SoonView.vue'), meta: { nav: true } },
    { path: '/admin', name: 'admin', component: () => import('../views/SoonView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ],
  scrollBehavior: () => ({ top: 0 })
})

// style.css e accessibility.css usano body[data-page="login"] ecc.: lo teniamo aggiornato
router.afterEach((to) => { document.body.dataset.page = to.name })

export default router
