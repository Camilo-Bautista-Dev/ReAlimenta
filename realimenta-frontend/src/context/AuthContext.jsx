
import { createContext, useContext, useReducer } from 'react'

// 1. Crear el contexto global
const AuthContext = createContext()

// 2. Recuperar la sesión guardada
const obtenerEstadoInicial = () => {
    const usuario = JSON.parse(
        sessionStorage.getItem('usuario') || 'null'
    )

    const token = sessionStorage.getItem('token')

    return {
        usuario,
        token,
        autenticado: Boolean(usuario && token)
    }
}

// 3. Reducer: controlar los cambios del estado
const authReducer = (estado, accion) => {

    switch (accion.type) {

        case 'LOGIN':
            return {
                usuario: accion.payload.usuario,
                token: accion.payload.token,
                autenticado: true
            }

        case 'LOGOUT':
            return {
                usuario: null,
                token: null,
                autenticado: false
            }

        default:
            return estado
    }
}

// 4. Proveedor global de autenticación
export function AuthProvider({ children }) {

    const [estado, dispatch] = useReducer(
        authReducer,
        null,
        obtenerEstadoInicial
    )

    // Iniciar sesión
    const iniciarSesion = (usuario, token) => {

        sessionStorage.setItem('token', token)
        sessionStorage.setItem('usuario', JSON.stringify(usuario))

        dispatch({
            type: 'LOGIN',
            payload: { usuario, token }
        })
    }

    // Cerrar sesión
    const cerrarSesion = () => {

        sessionStorage.removeItem('token')
        sessionStorage.removeItem('usuario')

        dispatch({ type: 'LOGOUT' })
    }

    return (
        <AuthContext.Provider
            value={{
                ...estado,
                iniciarSesion,
                cerrarSesion
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

// 5. Hook personalizado para utilizar el contexto
export function useAuth() {

    const contexto = useContext(AuthContext)

    if (!contexto) {
        throw new Error(
            'useAuth debe utilizarse dentro de AuthProvider'
        )
    }

    return contexto
}
