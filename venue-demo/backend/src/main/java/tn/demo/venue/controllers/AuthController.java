package tn.demo.venue.controllers;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import tn.demo.venue.dto.AuthDtos;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    @PostMapping("/login")
    public AuthDtos.LoginResponse login(@Valid @RequestBody AuthDtos.LoginRequest req) {
        // DEMO auth: accept anything non-empty
        return new AuthDtos.LoginResponse("demo-token", "Admin");
    }

    @GetMapping("/me")
    public AuthDtos.LoginResponse me() {
        return new AuthDtos.LoginResponse("demo-token", "Admin");
    }
}
