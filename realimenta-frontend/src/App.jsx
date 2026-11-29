

import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'

import Login from './pages/Login'
import Inicio from './pages/inicio'
import Usuarios from './pages/Usuarios'
import Alimentos from './pages/Alimentos'
import Donaciones from './pages/Donaciones'
import Solicitudes from './pages/Solicitudes'

import './App.css'

function App() {

    return (
        <BrowserRouter>

            <Routes>

                {/* Pantalla de inicio de sesión */}
                <Route path="/login" element={<Login />} />

                {/* Página principal */}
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
    )
}

export default App
