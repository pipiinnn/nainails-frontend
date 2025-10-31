<script setup>
import { RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth' // Kita akan buat ini nanti

const auth = useAuthStore()

// Coba panggil method untuk inisialisasi user jika sudah login
// auth.fetchUser() // Akan kita tambahkan nanti jika perlu

</script>

<template>
  <div id="app-container">
    <header class="app-header">
      <div class="logo-container">
        <img src="@/assets/logo.png" alt="NailArt App Logo" class="app-logo" />
      </div>
      <nav class="main-nav">
        <RouterLink to="/">Beranda</RouterLink>
        <RouterLink v-if="!auth.isAuthenticated" to="/register">Daftar</RouterLink>
        <RouterLink v-if="!auth.isAuthenticated" to="/login">Masuk</RouterLink>
        <RouterLink v-if="auth.isAuthenticated && auth.user?.role === 'customer'" to="/my-bookings">Booking Saya</RouterLink>
        <RouterLink v-if="auth.isAuthenticated && auth.user?.role === 'admin'" to="/admin/dashboard">Admin Dashboard</RouterLink>
        <button v-if="auth.isAuthenticated" @click="auth.logout()" class="logout-btn">Keluar</button>
      </nav>
    </header>

    <main class="app-main">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
#app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: var(--color-background-primary); /* Akan didefinisikan secara global */
}

.app-header {
  background-color: var(--color-quaternary-purple); /* Warna ungu dari logo */
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.logo-container {
  height: 50px;
}

.app-logo {
  height: 100%; /* Sesuaikan tinggi logo */
  width: auto;
}

.main-nav a {
  color: var(--color-text-light); /* Teks putih untuk navigasi di header ungu */
  margin-left: 1.5rem;
  text-decoration: none;
  font-weight: bold;
  transition: color 0.3s ease;
}

.main-nav a:hover,
.main-nav a.router-link-active {
  color: var(--color-secondary-yellow); /* Hover/active link */
}

.logout-btn {
  background-color: var(--color-primary-red);
  color: var(--color-text-light);
  border: none;
  padding: 0.5rem 1rem;
  margin-left: 1.5rem;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color 0.3s ease;
}

.logout-btn:hover {
  background-color: darken(var(--color-primary-red), 10%); /* Perlu SASS/LESS atau hitung manual */
}

.app-main {
  flex-grow: 1;
  padding: 2rem;
  display: flex;
  justify-content: center; /* Untuk menempatkan konten di tengah */
  align-items: flex-start; /* Untuk menempatkan konten di bagian atas */
}

/* Global styles */
body {
  font-family: Arial, sans-serif;
  margin: 0;
  background-color: var(--color-background-primary);
}
</style>

<style>
/* Global styles untuk color palette */
:root {
  --color-primary-red: #FF8F8F;
  --color-secondary-yellow: #FFF1CB;
  --color-tertiary-blue: #C2E2FA;
  --color-quaternary-purple: #B7A3E3;
  --color-background-primary: #f8f8f8; /* Warna background aplikasi */
  --color-text-dark: #333333;
  --color-text-light: #ffffff;
  --color-success: #4CAF50;
  --color-danger: #F44336;
  --color-border: #ddd;
}

/* Styles umum untuk form */
.form-group {
  margin-bottom: 1rem;
}
.form-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: bold;
}
.form-input {
  width: 100%;
  padding: 0.8rem;
  border: 1px solid var(--color-border);
  border-radius: 5px;
  font-size: 1rem;
}
.form-error {
  color: var(--color-danger);
  font-size: 0.85rem;
  margin-top: 0.25rem;
}
.btn-primary {
  background-color: var(--color-quaternary-purple);
  color: var(--color-text-light);
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.3s ease;
}
.btn-primary:hover {
  background-color: darken(var(--color-quaternary-purple), 10%);
}
</style>
