<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';
import BookingForm from '@/components/BookingForm.vue';

const API_BASE_URL = 'http://127.0.0.1:8000/api'; // Pastikan sesuai backend
const auth = useAuthStore(); // Inisialisasi store

const services = ref([]);
const selectedService = ref(null);

const fetchServices = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/services`);
    services.value = response.data;
  } catch (error) {
    console.error('Error fetching services:', error);
  }
};

onMounted(fetchServices);
</script>

<template>
  <div class="home-container">
    <h1 class="text-center">Selamat Datang di Aplikasi NailArt Home Service</h1>
    <p class="text-center description">Pesan layanan nail art favorit Anda dengan mudah dan nyaman di rumah.</p>

    <section class="services-section">
      <h2 class="section-title">Layanan Kami</h2>
      <div class="service-list">
        <div
          v-for="service in services"
          :key="service.id"
          class="service-card"
          :class="{ 'selected': selectedService && selectedService.id === service.id }"
          @click="selectedService = service"
        >
          <h3>{{ service.name }}</h3>
          <p>{{ service.description }}</p>
          <div class="service-meta">
            <span>Harga: Rp {{ service.price.toLocaleString('id-ID') }}</span>
            <span>Durasi: {{ service.duration_minutes }} menit</span>
          </div>
        </div>
      </div>
    </section>

    <section v-if="auth.isAuthenticated && auth.user?.role === 'customer'" class="booking-section">
      <h2 class="section-title">Pesan Layanan Sekarang</h2>
      <div v-if="selectedService">
        <BookingForm :selected-service="selectedService" />
      </div>
      <p v-else class="text-center">Silakan pilih layanan di atas untuk melanjutkan pemesanan.</p>
    </section>
    <section v-else-if="!auth.isAuthenticated" class="auth-prompt">
      <p>Silakan <RouterLink to="/login">Masuk</RouterLink> atau <RouterLink to="/register">Daftar</RouterLink> untuk mulai memesan.</p>
    </section>
  </div>
</template>

<style scoped>
.home-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.05);
}

.text-center {
  text-align: center;
}

.description {
  margin-bottom: 2rem;
  color: #666;
}

.section-title {
  text-align: center;
  color: var(--color-quaternary-purple);
  margin-bottom: 1.5rem;
  border-bottom: 2px solid var(--color-secondary-yellow);
  padding-bottom: 0.5rem;
}

.services-section {
  margin-bottom: 2rem;
}

.service-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.service-card {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: var(--color-tertiary-blue); /* Warna dasar card */
  color: var(--color-text-dark);
}

.service-card:hover {
  box-shadow: 0 6px 12px rgba(0,0,0,0.1);
  transform: translateY(-5px);
}

.service-card.selected {
  border-color: var(--color-quaternary-purple);
  box-shadow: 0 0 0 3px var(--color-quaternary-purple);
  background-color: var(--color-secondary-yellow); /* Warna card saat terpilih */
}

.service-card h3 {
  margin-top: 0;
  color: var(--color-quaternary-purple);
  margin-bottom: 0.5rem;
}

.service-card p {
  font-size: 0.95rem;
  margin-bottom: 1rem;
}

.service-meta span {
  display: block;
  font-size: 0.85rem;
  color: #555;
}

.booking-section {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px dashed var(--color-border);
}

.auth-prompt {
  text-align: center;
  margin-top: 2rem;
  padding: 1.5rem;
  background-color: var(--color-tertiary-blue);
  border-radius: 8px;
  color: var(--color-text-dark);
}
.auth-prompt a {
  color: var(--color-quaternary-purple);
  font-weight: bold;
  text-decoration: none;
}
.auth-prompt a:hover {
  text-decoration: underline;
}
</style>
