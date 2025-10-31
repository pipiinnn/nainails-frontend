<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const name = ref('')
const phoneNumber = ref('')
const password = ref('')
const passwordConfirmation = ref('')

const handleRegister = async () => {
  await auth.register({
    name: name.value,
    phone_number: phoneNumber.value,
    password: password.value,
    password_confirmation: passwordConfirmation.value
  })
}
</script>

<template>
  <div class="auth-card">
    <h2>Daftar Akun Baru</h2>
    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <label for="name" class="form-label">Nama Lengkap:</label>
        <input type="text" id="name" v-model="name" class="form-input" required />
        <span v-if="auth.authErrors?.name" class="form-error">{{ auth.authErrors.name[0] }}</span>
      </div>
      <div class="form-group">
        <label for="phone_number" class="form-label">Nomor Telepon:</label>
        <input type="text" id="phone_number" v-model="phoneNumber" class="form-input" required />
        <span v-if="auth.authErrors?.phone_number" class="form-error">{{ auth.authErrors.phone_number[0] }}</span>
      </div>
      <div class="form-group">
        <label for="password" class="form-label">Password:</label>
        <input type="password" id="password" v-model="password" class="form-input" required />
        <span v-if="auth.authErrors?.password" class="form-error">{{ auth.authErrors.password[0] }}</span>
      </div>
      <div class="form-group">
        <label for="password_confirmation" class="form-label">Konfirmasi Password:</label>
        <input type="password" id="password_confirmation" v-model="passwordConfirmation" class="form-input" required />
      </div>
      <button type="submit" class="btn-primary">Daftar</button>
      <div v-if="auth.authErrors?.general" class="form-error mt-3">{{ auth.authErrors.general[0] }}</div>
    </form>
  </div>
</template>

<style scoped>
.auth-card {
  background-color: #fff;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}
.auth-card h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: var(--color-quaternary-purple);
}
.mt-3 {
  margin-top: 1rem;
}
</style>
