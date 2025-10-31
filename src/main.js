import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useAuthStore } from './stores/auth' // Import store

const app = createApp(App)
const pinia = createPinia() // Buat instance Pinia

app.use(pinia) // Gunakan Pinia
app.use(router)

// Inisialisasi Axios global dan token dari Pinia
const authStore = useAuthStore() // Dapatkan instance store
authStore.initializeAuth() // Panggil action untuk set header

app.mount('#app')
