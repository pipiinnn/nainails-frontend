<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useAuthStore } from '@/stores/auth' // Pastikan ini diimpor

const API_BASE_URL = 'http://127.0.0.1:8000/api'
const auth = useAuthStore()

const myBookings = ref([]);
const isLoading = ref(true);
const errorMessage = ref('');

const fetchMyBookings = async () => {
  isLoading.value = true;
  errorMessage.value = '';
  try {
    auth.setAuthHeader(); // Pastikan token terkirim
    const response = await axios.get(`${API_BASE_URL}/my-bookings`);
    myBookings.value = response.data;
  } catch (error) {
    console.error('Error fetching my bookings:', error);
    errorMessage.value = 'Gagal memuat daftar booking Anda. Silakan coba lagi.';
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchMyBookings);
</script>

<template>
  <div class="my-bookings-container">
    <h1 class="text-center">Booking Saya</h1>

    <div v-if="isLoading" class="loading-message">Memuat booking Anda...</div>
    <div v-else-if="errorMessage" class="error-message">{{ errorMessage }}</div>
    <div v-else-if="myBookings.length === 0" class="no-bookings-message">Anda belum memiliki booking.</div>
    <div v-else class="bookings-list">
      <div v-for="booking in myBookings" :key="booking.id" class="booking-card">
        <div class="booking-header">
          <h3>{{ booking.service.name }}</h3>
          <span :class="['status-badge', booking.status]">{{ booking.status }}</span>
        </div>
        <p><strong>Tanggal & Waktu:</strong> {{ new Date(booking.start_time).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }) }}</p>
        <p><strong>Perkiraan Selesai:</strong> {{ new Date(booking.end_time).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }) }}</p>
        <p><strong>Alamat:</strong> {{ booking.address }}</p>
        <p><strong>Harga:</strong> Rp {{ booking.service.price.toLocaleString('id-ID') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-bookings-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.05);
}

.text-center {
  text-align: center;
  color: var(--color-quaternary-purple);
  margin-bottom: 2rem;
}

.loading-message, .error-message, .no-bookings-message {
  text-align: center;
  padding: 1rem;
  border-radius: 5px;
  margin-top: 1.5rem;
}

.loading-message {
  background-color: var(--color-tertiary-blue);
  color: var(--color-text-dark);
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.no-bookings-message {
  background-color: var(--color-secondary-yellow);
  color: var(--color-text-dark);
}

.bookings-list {
  display: grid;
  gap: 1.5rem;
}

.booking-card {
  border: 1px solid var(--color-border);
  border-radius: 8px;
  padding: 1.5rem;
  background-color: #fefefe;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.booking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  border-bottom: 1px dashed var(--color-border);
  padding-bottom: 0.75rem;
}

.booking-card h3 {
  margin: 0;
  color: var(--color-quaternary-purple);
}

.status-badge {
  padding: 0.4rem 0.8rem;
  border-radius: 15px;
  font-size: 0.8rem;
  font-weight: bold;
  color: #fff;
}

.status-badge.pending {
  background-color: var(--color-secondary-yellow);
  color: var(--color-text-dark);
}
.status-badge.confirmed {
  background-color: var(--color-success);
}
.status-badge.completed {
  background-color: #6c757d; /* Abu-abu */
}
.status-badge.cancelled {
  background-color: var(--color-danger);
}

.booking-card p {
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
  color: #555;
}

.booking-card p strong {
  color: var(--color-text-dark);
}
</style>
