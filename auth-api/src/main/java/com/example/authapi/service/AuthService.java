package com.example.authapi.service;

import com.example.authapi.dto.LoginRequest;
import com.example.authapi.dto.LoginResponse;
import com.example.authapi.model.User;
import com.example.authapi.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    // Simple token storage (use Redis in production)
    private Map<String, String> tokenStore = new HashMap<>();
    private Map<String, LocalDateTime> tokenExpiry = new HashMap<>();

    public LoginResponse login(LoginRequest request) {
        // Find user by username
        Optional<User> userOpt = userRepository.findByUsername(request.getUsername());

        if (userOpt.isEmpty()) {
            return new LoginResponse(false, "User not found");
        }

        User user = userOpt.get();

        // Check password (plain text - mention this is for demo only)
        if (!user.getPassword().equals(request.getPassword())) {
            return new LoginResponse(false, "Invalid password");
        }

        // Check if user is active
        if (!"ACTIVE".equals(user.getStatus())) {
            return new LoginResponse(false, "Account is inactive");
        }

        // Generate token
        String token = UUID.randomUUID().toString();

        // Store token (valid for 24 hours)
        tokenStore.put(token, user.getUsername());
        tokenExpiry.put(token, LocalDateTime.now().plusHours(24));

        // Clean expired tokens
        cleanExpiredTokens();

        // Create response
        LoginResponse response = new LoginResponse();
        response.setSuccess(true);
        response.setMessage("Login successful");
        response.setToken(token);
        response.setUsername(user.getUsername());

        return response;
    }

    public String logout(String token) {
        if (tokenStore.containsKey(token)) {
            tokenStore.remove(token);
            tokenExpiry.remove(token);
            return "Logout successful";
        }
        return "Invalid token";
    }

    public boolean validateToken(String token) {
        if (!tokenStore.containsKey(token)) {
            return false;
        }

        // Check if token expired
        LocalDateTime expiry = tokenExpiry.get(token);
        if (expiry.isBefore(LocalDateTime.now())) {
            tokenStore.remove(token);
            tokenExpiry.remove(token);
            return false;
        }

        return true;
    }

    public String getUsernameFromToken(String token) {
        return tokenStore.get(token);
    }

    private void cleanExpiredTokens() {
        LocalDateTime now = LocalDateTime.now();
        tokenExpiry.entrySet().removeIf(entry -> entry.getValue().isBefore(now));
        tokenStore.keySet().removeIf(key -> !tokenExpiry.containsKey(key));
    }
}