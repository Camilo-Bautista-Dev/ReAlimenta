
import axios from 'axios'

const api = axios.create({
    baseURL: 'https://realimenta-api-qnry.onrender.com/api',
})

// Agrega el JWT automáticamente a cada petición.
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('token')

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

export default api
