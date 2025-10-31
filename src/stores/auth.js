// src/stores/auth.js
import { defineStore } from 'pinia'
import axios from 'axios'
import router from '@/router' // Import router

const API_BASE_URL = 'http://127.0.0.1:8000/api' // Ganti dengan URL Laravel Anda

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),
    authErrors: null
  }),

  actions: {
    // Set token Axios
    setAuthHeader() {
      if (this.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${this.token}`
      } else {
        delete axios.defaults.headers.common['Authorization']
      }
    },

    async register(userData) {
      try {
        const response = await axios.post(`${API_BASE_URL}/register`, userData)
        this.authErrors = null
        alert(response.data.message)
        router.push('/login') // Arahkan ke halaman login setelah register
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.authErrors = error.response.data
        } else {
          console.error('Registration error:', error)
          this.authErrors = { general: ['Terjadi kesalahan saat pendaftaran.'] }
        }
      }
    },

    async login(credentials) {
      try {
        const response = await axios.post(`${API_BASE_URL}/login`, credentials)
        this.token = response.data.access_token
        this.user = response.data.user
        this.isAuthenticated = true
        this.authErrors = null

        localStorage.setItem('token', this.token)
        localStorage.setItem('user', JSON.stringify(this.user))
        this.setAuthHeader() // Set header untuk request selanjutnya

        // Redirect berdasarkan role
        if (this.user.role === 'admin') {
          router.push('/admin/dashboard')
        } else {
          router.push('/')
        }
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.authErrors = error.response.data.errors
        } else {
          console.error('Login error:', error)
          this.authErrors = { general: ['Nomor telepon atau password salah.'] }
        }
      }
    },

    async logout() {
      try {
        this.setAuthHeader(); // Pastikan token terkirim untuk logout
        await axios.post(`${API_BASE_URL}/logout`)
      } catch (error) {
        console.error('Logout error:', error)
      } finally {
        this.token = null
        this.user = null
        this.isAuthenticated = false
        this.authErrors = null
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        this.setAuthHeader() // Hapus header
        router.push('/login')
      }
    },

    // Inisialisasi saat aplikasi dimuat
    initializeAuth() {
        this.setAuthHeader();
    }
  }
})
