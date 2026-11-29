
import axios from 'axios'

const api = axios.create({
    baseURL: 'http://localhost:8080/api',
})

// Interceptor: agrega el JWT automáticamente
// a cada petición que se envía al backend.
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
