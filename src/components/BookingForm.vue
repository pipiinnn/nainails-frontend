<script setup>
import { ref, watch, onMounted } from 'vue'
import axios from 'axios'
import { useAuthStore } from '@/stores/auth' // Tambahkan ini
import { useRouter } from 'vue-router'

const props = defineProps({
  selectedService: Object
})

const API_BASE_URL = 'http://127.0.0.1:8000/api'
const auth = useAuthStore()
const router = useRouter()

const selectedDate = ref('');
const availableSlots = ref([]);
const selectedSlotTime = ref('');
const bookingAddress = ref('');
const bookingErrors = ref(null);
const successMessage = ref('');

// Watch for date changes to fetch new slots
watch(selectedDate, (newDate) => {
  if (newDate) {
    fetchAvailableSlots(newDate);
  } else {
    availableSlots.value = [];
  }
});

// Fetch slots based on selected date
const fetchAvailableSlots = async (date) => {
  selectedSlotTime.value = ''; // Reset selected slot
  try {
    const response = await axios.get(`${API_BASE_URL}/available-slots?date=${date}`);
    availableSlots.value = response.data.slots;
    if (response.data.message) { // Jika ada pesan libur
        bookingErrors.value = { general: [response.data.message] };
    } else {
        bookingErrors.value = null;
    }
  } catch (error) {
    console.error('Error fetching available slots:', error);
    bookingErrors.value = { general: ['Gagal memuat slot waktu.'] };
    availableSlots.value = [];
  }
};

const handleBooking = async () => {
  bookingErrors.value = null;
  successMessage.value = '';

  if (!props.selectedService) {
    bookingErrors.value = { general: ['Silakan pilih layanan terlebih dahulu.'] };
    return;
  }
  if (!selectedDate.value) {
    bookingErrors.value = { general: ['Silakan pilih tanggal.'] };
    return;
  }
  if (!selectedSlotTime.value) {
    bookingErrors.value = { general: ['Silakan pilih slot waktu.'] };
    return;
  }
  if (!bookingAddress.value.trim()) {
    bookingErrors.value = { general: ['Alamat tidak boleh kosong.'] };
    return;
  }

  try {
    const fullStartTime = `${selectedDate.value} ${selectedSlotTime.value}:00`;
    const payload = {
      service_id: props.selectedService.id,
      start_time: fullStartTime,
      address: bookingAddress.value,
    };

    // Pastikan token terkirim
    auth.setAuthHeader();
    const response = await axios.post(`${API_BASE_URL}/bookings`, payload);

    successMessage.value = response.data.message;
    alert(response.data.message);
    router.push('/my-bookings'); // Redirect ke halaman booking saya

    // Reset form
    selectedDate.value = '';
    selectedSlotTime.value = '';
    bookingAddress.value = '';
    fetchAvailableSlots(selectedDate.value); // Refresh slots

  } catch (error) {
    if (error.response && error.response.data) {
      bookingErrors.value = error.response.data.errors || { general: [error.response.data.message || 'Terjadi kesalahan saat membuat booking.'] };
    } else {
      console.error('Booking error:', error);
      bookingErrors.value = { general: ['Terjadi kesalahan jaringan atau server.'] };
    }
  }
};

// Disable past dates
const getMinDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

onMounted(() => {
    // Inisialisasi tanggal minimum saat komponen dimuat
    selectedDate.value = getMinDate(); // Mengisi default tanggal hari ini
    fetchAvailableSlots(selectedDate.value); // Langsung fetch slot untuk hari ini
});

</script>

<template>
  <div class="booking-form-container">
    <h3>Pilih Tanggal & Waktu untuk {{ props.selectedService.name }}</h3>

    <div class="form-group">
      <label for="booking_date" class="form-label">Pilih Tanggal:</label>
      <input
        type="date"
        id="booking_date"
        v-model="selectedDate"
        class="form-input"
        :min="getMinDate()"
        required
      />
    </div>

    <div v-if="bookingErrors?.general" class="form-error text-center mb-3">{{ bookingErrors.general[0] }}</div>

    <div v-if="selectedDate && !bookingErrors?.general && availableSlots.length > 0" class="slot-selection">
      <h4>Pilih Slot Waktu (Durasi: {{ props.selectedService.duration_minutes }} menit)</h4>
      <div class="slots-grid">
        <button
          v-for="slot in availableSlots"
          :key="slot.time"
          :class="{ 'slot-btn': true, 'available': slot.available, 'booked': !slot.available, 'selected': selectedSlotTime === slot.time }"
          :disabled="!slot.available"
          @click="selectedSlotTime = slot.time"
        >
          {{ slot.time }}
        </button>
      </div>
    </div>
    <p v-else-if="selectedDate && !bookingErrors?.general" class="text-center">Tidak ada slot tersedia untuk tanggal ini.</p>

    <div v-if="selectedSlotTime && props.selectedService" class="booking-details mt-4">
      <p>Anda akan memesan <strong>{{ props.selectedService.name }}</strong> pada <strong>{{ selectedDate }}</strong> pukul <strong>{{ selectedSlotTime }}</strong>.</p>
      <p>Estimasi selesai pukul <strong>{{ new Date(new Date(`${selectedDate} ${selectedSlotTime}`).getTime() + props.selectedService.duration_minutes * 60000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }}</strong>.</p>
      <div class="form-group mt-3">
        <label for="address" class="form-label">Alamat Lengkap untuk Home Service:</label>
        <textarea
          id="address"
          v-model="bookingAddress"
          class="form-input"
          rows="3"
          placeholder="Contoh: Jl. Sudirman No. 12, Apartemen A, Lantai 5, Jakarta Pusat. Dengan patokan toko roti B."
          required
        ></textarea>
        <span v-if="bookingErrors?.address" class="form-error">{{ bookingErrors.address[0] }}</span>
      </div>
      <button @click="handleBooking" class="btn-primary">Konfirmasi Booking</button>
    </div>

    <div v-if="successMessage" class="success-message mt-3">{{ successMessage }}</div>
  </div>
</template>

<style scoped>
.booking-form-container {
  background-color: #f9f9f9;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
}
h3 {
  color: var(--color-primary-red);
  margin-bottom: 1.5rem;
  text-align: center;
}
.text-center {
    text-align: center;
}
.mb-3 {
    margin-bottom: 1rem;
}

.slot-selection h4 {
  margin-top: 1.5rem;
  margin-bottom: 1rem;
  color: var(--color-quaternary-purple);
  text-align: center;
}

.slots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 0.75rem;
  margin-top: 1rem;
}

.slot-btn {
  background-color: #eee;
  border: 1px solid #ccc;
  padding: 0.75rem 0.5rem;
  border-radius: 5px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.3s ease;
  text-align: center;
}

.slot-btn.available {
  background-color: var(--color-success);
  color: var(--color-text-light);
  border-color: var(--color-success);
}

.slot-btn.available:hover {
  background-color: darken(var(--color-success), 10%);
}

.slot-btn.booked {
  background-color: var(--color-danger);
  color: var(--color-text-light);
  border-color: var(--color-danger);
  cursor: not-allowed;
  opacity: 0.7;
}

.slot-btn.selected {
  outline: 3px solid var(--color-quaternary-purple); /* Border ungu untuk yang dipilih */
  box-shadow: 0 0 5px var(--color-quaternary-purple);
  transform: scale(1.02);
}

.booking-details {
  background-color: var(--color-tertiary-blue);
  padding: 1.5rem;
  border-radius: 8px;
  margin-top: 2rem;
  border: 1px solid var(--color-border);
}
.booking-details p {
    margin-bottom: 0.5rem;
    color: var(--color-text-dark);
}
.booking-details strong {
    color: var(--color-quaternary-purple);
}

.success-message {
  background-color: #d4edda;
  color: #155724;
  padding: 1rem;
  border-radius: 5px;
  margin-top: 1.5rem;
  border: 1px solid #c3e6cb;
  text-align: center;
}
</style>
