
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'

import Login from './pages/Login'
import Inicio from './pages/inicio'
import Usuarios from './pages/Usuarios'
import Alimentos from './pages/Alimentos'
import Donaciones from './pages/Donaciones'
import Solicitudes from './pages/Solicitudes'

import { AuthProvider } from './context/AuthContext'

import './App.css'

function App() {

    return (
        <AuthProvider>
            <BrowserRouter>

                <Routes>

                    <Route path="/login" element={<Login />} />

                    <Route
                        path="/"
                        element={
                            <>
                                <Navbar />
                                <Inicio />
                            </>
                        }
                    />

                    <Route
                        path="/usuarios"
                        element={<><Navbar /><Usuarios /></>}
                    />

                    <Route
                        path="/alimentos"
                        element={<><Navbar /><Alimentos /></>}
                    />

                    <Route
                        path="/donaciones"
                        element={<><Navbar /><Donaciones /></>}
                    />

                    <Route
                        path="/solicitudes"
                        element={<><Navbar /><Solicitudes /></>}
                    />

                </Routes>

            </BrowserRouter>
        </AuthProvider>
    )
}

export default App
