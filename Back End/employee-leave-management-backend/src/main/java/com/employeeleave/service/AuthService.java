package com.employeeleave.service;

import com.employeeleave.dto.AuthResponse;
import com.employeeleave.dto.LoginRequest;
import com.employeeleave.dto.RegisterRequest;
import com.employeeleave.entity.User;
import com.employeeleave.exception.DuplicateResourceException;
import com.employeeleave.exception.ResourceNotFoundException;
import com.employeeleave.repository.UserRepository;
import com.employeeleave.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService
{

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService)
    {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    //========================================
    // REGISTER
    //========================================

    public AuthResponse register(RegisterRequest request)
    {

        if (userRepository.existsByUsername(request.getUsername()))
        {
            throw new DuplicateResourceException("Username already exists");
        }

        User user = new User();

        user.setFullName(request.getFullName());
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(normalizeRole(request.getRole()));

        User savedUser = userRepository.save(user);

        return buildAuthResponse(savedUser);

    }

    //========================================
    // LOGIN
    //========================================

    public AuthResponse login(LoginRequest request)
    {

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Invalid Username or Password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword()))
        {
            throw new ResourceNotFoundException("Invalid Username or Password");
        }

        return buildAuthResponse(user);

    }

    private AuthResponse buildAuthResponse(User user)
    {

        AuthResponse response = new AuthResponse();

        response.setToken(jwtService.generateToken(user.getUsername()));
        response.setUserId(user.getUserId());
        response.setFullName(user.getFullName());
        response.setUsername(user.getUsername());
        response.setRole(displayRole(user.getRole()));

        return response;

    }

    private String normalizeRole(String role)
    {

        if (role == null || role.isBlank())
        {
            return "ROLE_USER";
        }

        String normalized = role.trim().toUpperCase();

        if (normalized.equals("ADMIN") || normalized.equals("ROLE_ADMIN"))
        {
            return "ROLE_ADMIN";
        }

        return "ROLE_USER";

    }

    private String displayRole(String role)
    {

        if ("ROLE_ADMIN".equals(role))
        {
            return "Admin";
        }

        return "User";

    }

}
