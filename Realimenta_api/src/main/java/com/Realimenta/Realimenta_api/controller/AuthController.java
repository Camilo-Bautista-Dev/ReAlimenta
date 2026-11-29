
package com.Realimenta.Realimenta_api.controller;

import com.Realimenta.Realimenta_api.dto.LoginRequest;
import com.Realimenta.Realimenta_api.dto.LoginResponse;
import com.Realimenta.Realimenta_api.servicie.AuthService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> iniciarSesion(
            @RequestBody LoginRequest request) {

        LoginResponse respuesta = authService.iniciarSesion(request);

        return ResponseEntity.ok(respuesta);
    }
}
