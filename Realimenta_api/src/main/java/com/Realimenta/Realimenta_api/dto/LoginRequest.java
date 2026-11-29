
package com.Realimenta.Realimenta_api.dto;

public class LoginRequest {

    private String correo;
    private String contrasena;

    // Constructor vacío
    public LoginRequest() {
    }

    // Obtener correo
    public String getCorreo() {
        return correo;
    }

    // Asignar correo
    public void setCorreo(String correo) {
        this.correo = correo;
    }

    // Obtener contraseña
    public String getContrasena() {
        return contrasena;
    }

    // Asignar contraseña
    public void setContrasena(String contrasena) {
        this.contrasena = contrasena;
    }
}
