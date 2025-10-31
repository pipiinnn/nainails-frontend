// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { useAuthStore } from '@/stores/auth' // Import auth store

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('../views/RegisterView.vue')
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue')
    },
    // Rute yang butuh autentikasi akan kita tambahkan nanti
    {
      path: '/my-bookings',
      name: 'my-bookings',
      component: () => import('../views/MyBookingsView.vue'), // Akan kita buat
      meta: { requiresAuth: true, role: 'customer' }
    },
    {
      path: '/admin/dashboard',
      name: 'admin-dashboard',
      component: () => import('../views/admin/AdminDashboardView.vue'), // Akan kita buat
      meta: { requiresAuth: true, role: 'admin' }
    }
  ]
})

// Navigation Guard
router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next('/login') // Redirect ke login jika tidak terautentikasi
  } else if (to.meta.role && auth.user?.role !== to.meta.role) {
    alert('Akses ditolak: Anda tidak memiliki izin.')
    next('/') // Redirect ke home jika role tidak sesuai
  } else if ((to.name === 'login' || to.name === 'register') && auth.isAuthenticated) {
    next('/') // Jangan biarkan user yang sudah login ke halaman login/register
  } else {
    next()
  }
})

export default router
