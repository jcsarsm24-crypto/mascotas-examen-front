import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'https://mascotas-examen-back.onrender.com')

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0
    const backendMessage =
      error.response?.data?.message || error.response?.data?.error || null

    let message = 'No se pudo completar la solicitud.'

    if (status === 400) {
      message = 'La solicitud contiene datos invalidos.'
    }

    if (status === 404) {
      message = 'No se encontro el recurso solicitado.'
    }

    if (status >= 500) {
      message = 'Error interno del servidor. Intenta nuevamente.'
    }

    if (status === 0) {
      message = 'No hay conexion con el servidor.'
    }

    return Promise.reject({
      status,
      message: backendMessage || message,
      data: error.response?.data || null,
    })
  },
)
