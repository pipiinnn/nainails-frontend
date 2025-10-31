<script setup>
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { useAuthStore } from '@/stores/auth' // Pastikan diimpor

const API_BASE_URL = 'http://127.0.0.1:8000/api'
const auth = useAuthStore()

// --- State untuk Booking ---
const allBookings = ref([]);
const isLoadingBookings = ref(true);

// --- State untuk Jadwal Kerja ---
const workSchedules = ref([]);
const isLoadingSchedules = ref(true);
const daysOfWeek = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const newSchedules = ref([]); // Untuk form input jam kerja

// --- State untuk Service (CRUD) ---
const services = ref([]);
const isLoadingServices = ref(true);
const serviceForm = ref({
  id: null,
  name: '',
  description: '',
  price: '',
  duration_minutes: 120
});

// --- State Umum ---
const errorMessage = ref('');
const successMessage = ref('');

// --- Computed Properties ---
const isEditingService = computed(() => !!serviceForm.value.id);
const pendingBookings = computed(() => allBookings.value.filter(b => b.status === 'pending'));
const confirmedBookings = computed(() => allBookings.value.filter(b => b.status === 'confirmed'));
const completedBookings = computed(() => allBookings.value.filter(b => b.status === 'completed'));
const cancelledBookings = computed(() => allBookings.value.filter(b => b.status === 'cancelled'));


// ===================================
// === FUNGSI-FUNGSI ===
// ===================================

// --- Booking Management ---
const fetchAllBookings = async () => {
  isLoadingBookings.value = true;
  try {
    auth.setAuthHeader();
    const response = await axios.get(`${API_BASE_URL}/admin/bookings`);
    allBookings.value = response.data;
  } catch (error) {
    console.error('Error fetching all bookings:', error);
    errorMessage.value = 'Gagal memuat semua booking.';
  } finally {
    isLoadingBookings.value = false;
  }
};

const confirmBooking = async (bookingId) => {
  successMessage.value = '';
  errorMessage.value = '';
  try {
    auth.setAuthHeader();
    const response = await axios.put(`${API_BASE_URL}/admin/bookings/${bookingId}/confirm`);
    successMessage.value = response.data.message;
    await fetchAllBookings(); // Refresh list
  } catch (error) {
    console.error('Error confirming booking:', error);
    errorMessage.value = error.response?.data?.message || 'Gagal mengkonfirmasi booking.';
  }
};

const completeBooking = async (bookingId) => {
  successMessage.value = '';
  errorMessage.value = '';
  try {
    auth.setAuthHeader();
    const response = await axios.put(`${API_BASE_URL}/admin/bookings/${bookingId}/complete`);
    successMessage.value = response.data.message;
    await fetchAllBookings(); // Refresh list
  } catch (error) {
    console.error('Error completing booking:', error);
    errorMessage.value = error.response?.data?.message || 'Gagal menyelesaikan booking.';
  }
};

const cancelBooking = async (bookingId) => {
  if (!confirm('Apakah Anda yakin ingin MEMBATALKAN booking ini?')) {
    return;
  }

  successMessage.value = '';
  errorMessage.value = '';
  try {
    auth.setAuthHeader();
    const response = await axios.put(`${API_BASE_URL}/admin/bookings/${bookingId}/cancel`);
    successMessage.value = response.data.message;
    await fetchAllBookings(); // Refresh list
  } catch (error) {
    console.error('Error cancelling booking:', error);
    errorMessage.value = error.response?.data?.message || 'Gagal membatalkan booking.';
  }
};

// --- Work Schedule Management ---
const fetchWorkSchedules = async () => {
  isLoadingSchedules.value = true;
  errorMessage.value = '';
  try {
    auth.setAuthHeader();
    const response = await axios.get(`${API_BASE_URL}/admin/work-schedules`);

    newSchedules.value = response.data.map(schedule => ({
      day_of_week: schedule.day_of_week,
      start_time: schedule.start_time ? schedule.start_time.substring(0, 5) : null,
      end_time: schedule.end_time ? schedule.end_time.substring(0, 5) : null,
      is_off: schedule.is_off,
    }));
    workSchedules.value = response.data;
  } catch (error) {
    console.error('Error fetching work schedules:', error);
    errorMessage.value = 'Gagal memuat jadwal kerja.';
  } finally {
    isLoadingSchedules.value = false;
  }
};

const updateWorkSchedules = async () => {
  successMessage.value = '';
  errorMessage.value = '';
  try {
    auth.setAuthHeader();
    const payload = { schedules: newSchedules.value };
    const response = await axios.post(`${API_BASE_URL}/admin/work-schedules`, payload);
    successMessage.value = response.data.message;
    await fetchWorkSchedules();
  } catch (error) {
    console.error('Error updating work schedules:', error);
    if (error.response && error.response.status === 422) {
        errorMessage.value = 'Validasi gagal: ' + Object.values(error.response.data.errors || {'error': [error.response.data.message]}).flat().join(', ');
    } else {
        errorMessage.value = 'Gagal memperbarui jam kerja.';
    }
  }
};

// --- Service Management (CRUD) ---
const fetchServices = async () => {
  isLoadingServices.value = true;
  try {
    auth.setAuthHeader();
    const response = await axios.get(`${API_BASE_URL}/admin/services`);
    services.value = response.data;
  } catch (error) {
    console.error('Error fetching services:', error);
    errorMessage.value = 'Gagal memuat daftar layanan.';
  } finally {
    isLoadingServices.value = false;
  }
};

const resetServiceForm = () => {
  serviceForm.value = {
    id: null,
    name: '',
    description: '',
    price: '',
    duration_minutes: 120
  };
};

const editService = (service) => {
  serviceForm.value = { ...service };
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const handleServiceSubmit = async () => {
  successMessage.value = '';
  errorMessage.value = '';
  auth.setAuthHeader();

  try {
    if (isEditingService.value) {
      await axios.put(`${API_BASE_URL}/admin/services/${serviceForm.value.id}`, serviceForm.value);
      successMessage.value = 'Layanan berhasil diperbarui.';
    } else {
      await axios.post(`${API_BASE_URL}/admin/services`, serviceForm.value);
      successMessage.value = 'Layanan baru berhasil ditambahkan.';
    }
    await fetchServices();
    resetServiceForm();
  } catch (error) {
    console.error('Error saving service:', error);
    errorMessage.value = 'Gagal menyimpan layanan. Periksa kembali data input Anda.';
  }
};

const deleteService = async (serviceId) => {
  if (!confirm('Apakah Anda yakin ingin menghapus layanan ini?')) {
    return;
  }

  successMessage.value = '';
  errorMessage.value = '';
  auth.setAuthHeader();

  try {
    await axios.delete(`${API_BASE_URL}/admin/services/${serviceId}`);
    successMessage.value = 'Layanan berhasil dihapus.';
    await fetchServices();
  } catch (error) {
    console.error('Error deleting service:', error);
    errorMessage.value = 'Gagal menghapus layanan.';
  }
};

// --- Lifecycle Hook ---
onMounted(() => {
  fetchAllBookings();
  fetchWorkSchedules();
  fetchServices();
});

// --- Helper ---
const getDayName = (dayIndex) => daysOfWeek[dayIndex];
</script>

<template>
  <div class="admin-dashboard-container">
    <h1 class="text-center">Admin Dashboard</h1>

    <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
    <div v-if="successMessage" class="success-message">{{ successMessage }}</div>

    <section class="admin-section work-schedule-section">
      <h2 class="section-title">Manajemen Jadwal Kerja</h2>
      <div v-if="isLoadingSchedules" class="loading-message">Memuat jadwal kerja...</div>
      <form v-else class="schedule-form-grid" @submit.prevent="updateWorkSchedules">
        <div v-for="schedule in newSchedules" :key="schedule.day_of_week" class="schedule-item">
          <label class="schedule-label">{{ getDayName(schedule.day_of_week) }}:</label>
          <div class="schedule-inputs">
            <input type="time" v-model="schedule.start_time" :disabled="schedule.is_off" class="form-input" />
            <span>-</span>
            <input type="time" v-model="schedule.end_time" :disabled="schedule.is_off" class="form-input" />
            <label class="checkbox-label">
              <input type="checkbox" v-model="schedule.is_off" /> Off
            </label>
          </div>
        </div>
        <button type="submit" class="btn-primary full-width">Update Jadwal</button>
      </form>
    </section>

    <section class="admin-section service-crud-section">
      <h2 class="section-title">Manajemen Layanan (CRUD)</h2>

      <form @submit.prevent="handleServiceSubmit" class="service-form">
        <h3 class="subsection-title">{{ isEditingService ? 'Edit Layanan' : 'Tambah Layanan Baru' }}</h3>
        <div class="form-group">
          <label class="form-label">Nama Layanan:</label>
          <input type="text" v-model="serviceForm.name" class="form-input" required>
        </div>
        <div class="form-group">
          <label class="form-label">Deskripsi:</label>
          <textarea v-model="serviceForm.description" class="form-input" rows="3"></textarea>
        </div>
        <div class="form-grid">
          <div class="form-group">
            <label class="form-label">Harga (Rp):</label>
            <input type="number" v-model="serviceForm.price" class="form-input" placeholder="Contoh: 150000" required>
          </div>
          <div class="form-group">
            <label class="form-label">Durasi (menit):</label>
            <input type="number" v-model="serviceForm.duration_minutes" class="form-input" placeholder="Contoh: 120" required>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn-primary">{{ isEditingService ? 'Update' : 'Simpan' }}</button>
          <button v-if="isEditingService" type="button" @click="resetServiceForm" class="btn-secondary">
            Batal Edit
          </button>
        </div>
      </form>

      <div class="service-list-container">
        <h3 class="subsection-title">Daftar Layanan Saat Ini</h3>
        <div v-if="isLoadingServices" class="loading-message">Memuat layanan...</div>
        <div v-else-if="services.length === 0" class="no-data-message-small">Belum ada layanan.</div>
        <div v-else class="service-list">
          <div v-for="service in services" :key="service.id" class="service-item">
            <div class="service-info">
              <h4>{{ service.name }} ({{ service.duration_minutes }} menit)</h4>
              <p>Rp {{ parseFloat(service.price).toLocaleString('id-ID') }}</p>
            </div>
            <div class="service-actions">
              <button @click="editService(service)" class="btn-edit">Edit</button>
              <button @click="deleteService(service.id)" class="btn-delete">Hapus</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="admin-section all-bookings-section">
      <h2 class="section-title">Manajemen Booking</h2>

      <div v-if="isLoadingBookings" class="loading-message">Memuat semua booking...</div>
      <div v-else-if="allBookings.length === 0" class="no-data-message">Belum ada booking.</div>

      <div v-else>
        <h3 class="subsection-title">Menunggu Konfirmasi ({{ pendingBookings.length }})</h3>
        <div v-if="pendingBookings.length === 0" class="no-data-message-small">Tidak ada booking yang menunggu.</div>
        <div class="bookings-list">
          <div v-for="booking in pendingBookings" :key="booking.id" class="booking-card">
            <div class="booking-header">
              <h3>{{ booking.service.name }}</h3>
              <span :class="['status-badge', booking.status]">{{ booking.status }}</span>
            </div>
            <p><strong>Customer:</strong> {{ booking.customer.name }} ({{ booking.customer.phone_number }})</p>
            <p><strong>Tanggal & Waktu:</strong> {{ new Date(booking.start_time).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }) }}</p>
            <p><strong>Alamat:</strong> {{ booking.address }}</p>
            <p><strong>Harga:</strong> Rp {{ booking.service.price.toLocaleString('id-ID') }}</p>

            <div class="booking-actions">
              <button @click="confirmBooking(booking.id)" class="btn-confirm">
                Konfirmasi
              </button>
              <button @click="cancelBooking(booking.id)" class="btn-cancel">
                Batalkan
              </button>
            </div>
          </div>
        </div>

        <h3 class="subsection-title mt-4">Sudah Dikonfirmasi ({{ confirmedBookings.length }})</h3>
        <div v-if="confirmedBookings.length === 0" class="no-data-message-small">Tidak ada booking yang dikonfirmasi.</div>
        <div class="bookings-list">
          <div v-for="booking in confirmedBookings" :key="booking.id" class="booking-card">
            <div class="booking-header">
              <h3>{{ booking.service.name }}</h3>
              <span :class="['status-badge', booking.status]">{{ booking.status }}</span>
            </div>
            <p><strong>Customer:</strong> {{ booking.customer.name }} ({{ booking.customer.phone_number }})</p>
            <p><strong>Tanggal & Waktu:</strong> {{ new Date(booking.start_time).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }) }}</p>
            <p><strong>Alamat:</strong> {{ booking.address }}</p>
            <p><strong>Harga:</strong> Rp {{ booking.service.price.toLocaleString('id-ID') }}</p>

            <div class="booking-actions">
              <button @click="completeBooking(booking.id)" class="btn-complete">
                Selesaikan
              </button>
              <button @click="cancelBooking(booking.id)" class="btn-cancel">
                Batalkan
              </button>
            </div>
          </div>
        </div>

        <h3 class="subsection-title mt-4">Sudah Selesai ({{ completedBookings.length }})</h3>
        <div v-if="completedBookings.length === 0" class="no-data-message-small">Tidak ada booking yang selesai.</div>
        <div class="bookings-list">
          <div v-for="booking in completedBookings" :key="booking.id" class="booking-card">
            <div class="booking-header">
              <h3>{{ booking.service.name }}</h3>
              <span :class="['status-badge', booking.status]">{{ booking.status }}</span>
            </div>
            <p><strong>Customer:</strong> {{ booking.customer.name }} ({{ booking.customer.phone_number }})</p>
            <p><strong>Tanggal & Waktu:</strong> {{ new Date(booking.start_time).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }) }}</p>
            <p><strong>Alamat:</strong> {{ booking.address }}</p>
            <p><strong>Harga:</strong> Rp {{ booking.service.price.toLocaleString('id-ID') }}</p>
          </div>
        </div>

        <h3 class="subsection-title mt-4">Dibatalkan ({{ cancelledBookings.length }})</h3>
        <div v-if="cancelledBookings.length === 0" class="no-data-message-small">Tidak ada booking yang dibatalkan.</div>
        <div class="bookings-list">
          <div v-for="booking in cancelledBookings" :key="booking.id" class="booking-card">
            <div class="booking-header">
              <h3>{{ booking.service.name }}</h3>
              <span :class="['status-badge', booking.status]">{{ booking.status }}</span>
            </div>
            <p><strong>Customer:</strong> {{ booking.customer.name }} ({{ booking.customer.phone_number }})</p>
            <p><strong>Tanggal & Waktu:</strong> {{ new Date(booking.start_time).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }) }}</p>
            <p><strong>Alamat:</strong> {{ booking.address }}</p>
            <p><strong>Harga:</strong> Rp {{ booking.service.price.toLocaleString('id-ID') }}</p>
          </div>
        </div>

      </div>
    </section>
  </div>
</template>

<style scoped>
/* Layout Global */
.admin-dashboard-container {
  max-width: 1000px;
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

.admin-section {
  margin-bottom: 3rem;
  padding-bottom: 2rem;
  border-bottom: 1px dashed var(--color-border);
}
.admin-section:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
}

.section-title {
  text-align: center;
  color: var(--color-primary-red);
  margin-bottom: 2rem;
  border-bottom: 2px solid var(--color-secondary-yellow);
  padding-bottom: 0.5rem;
}

/* Pesan Status */
.loading-message, .error-message, .success-message, .no-data-message {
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

.success-message {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.no-data-message {
    background-color: var(--color-secondary-yellow);
    color: var(--color-text-dark);
}

/* Work Schedule */
.schedule-form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  background-color: #f0f0f0;
  padding: 1.5rem;
  border-radius: 8px;
}

.schedule-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.schedule-label {
  font-weight: bold;
  color: var(--color-quaternary-purple);
}

.schedule-inputs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.schedule-inputs .form-input {
  flex: 1;
  padding: 0.5rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  white-space: nowrap;
}

.full-width {
    grid-column: 1 / -1;
    margin-top: 1rem;
}

/* Service CRUD */
.service-crud-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  align-items: flex-start;
}

@media (max-width: 900px) {
  .service-crud-section {
    grid-template-columns: 1fr;
  }
}

.service-form {
  background-color: #f9f9f9;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
  border: none;
  padding: 0.8rem 1.5rem;
  border-radius: 5px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.3s ease;
}
.btn-secondary:hover {
  background-color: #5a6268;
}

.service-list-container {
  max-height: 500px;
  overflow-y: auto;
  padding: 0.5rem;
}

.service-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.service-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background-color: #fefefe;
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

.service-info h4 {
  margin: 0 0 0.25rem 0;
  color: var(--color-quaternary-purple);
}
.service-info p {
  margin: 0;
  font-weight: bold;
}

.service-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-edit {
  background-color: var(--color-tertiary-blue);
  color: var(--color-text-dark);
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
}
.btn-delete {
  background-color: var(--color-danger);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
}


/* Bookings List */
.subsection-title {
  font-size: 1.25rem;
  color: #555;
  margin-top: 1.5rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #eee;
}

.no-data-message-small {
  text-align: center;
  font-style: italic;
  color: #777;
  padding: 1rem;
  background-color: #f9f9f9;
  border-radius: 5px;
}

.mt-4 {
  margin-top: 2.5rem;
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
  background-color: #6c757d;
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

.booking-actions {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px dashed var(--color-border);
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.btn-confirm {
  background-color: var(--color-success);
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.9rem;
  transition: background-color 0.3s ease;
}
.btn-confirm:hover {
  background-color: #45a049;
}

.btn-complete {
  background-color: var(--color-tertiary-blue);
  color: var(--color-text-dark);
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.9rem;
  transition: background-color 0.3s ease;
}
.btn-complete:hover {
  background-color: #a9cbe8;
}

.btn-cancel {
  background-color: var(--color-danger);
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.9rem;
  transition: background-color 0.3s ease;
}
.btn-cancel:hover {
  background-color: #d32f2f;
}
</style>
