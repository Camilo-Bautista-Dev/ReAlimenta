
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Navbar from './components/Navbar'

import Login from './pages/Login'
import Inicio from './pages/Inicio'
import Usuarios from './pages/Usuarios'
import Alimentos from './pages/Alimentos'
import Donaciones from './pages/Donaciones'
import Solicitudes from './pages/Solicitudes'

import { AuthProvider, useAuth } from './context/AuthContext'

import './App.css'

function RutaProtegida({ children, soloAdmin = false }) {
    const { usuario, autenticado } = useAuth()

    if (!autenticado) {
        return <Navigate to="/login" replace />
    }

    if (soloAdmin && usuario?.tipoUsuario !== 'ADMIN') {
        return <Navigate to="/" replace />
    }

    return (
        <>
            <Navbar />
            {children}
        </>
    )
}

function Rutas() {
    const { autenticado } = useAuth()

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    autenticado
                        ? <Navigate to="/" replace />
                        : <Login />
                }
            />

            <Route
                path="/"
                element={
                    <RutaProtegida>
                        <Inicio />
                    </RutaProtegida>
                }
            />

            <Route
                path="/usuarios"
                element={
                    <RutaProtegida soloAdmin>
                        <Usuarios />
                    </RutaProtegida>
                }
            />

            <Route
                path="/alimentos"
                element={
                    <RutaProtegida>
                        <Alimentos />
                    </RutaProtegida>
                }
            />

            <Route
                path="/donaciones"
                element={
                    <RutaProtegida>
                        <Donaciones />
                    </RutaProtegida>
                }
            />

            <Route
                path="/solicitudes"
                element={
                    <RutaProtegida>
                        <Solicitudes />
                    </RutaProtegida>
                }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Rutas />
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
