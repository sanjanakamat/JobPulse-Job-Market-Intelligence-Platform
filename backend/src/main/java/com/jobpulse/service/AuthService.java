package com.jobpulse.service;

import com.jobpulse.dto.RegisterRequest;
import com.jobpulse.dto.UserResponse;
import com.jobpulse.entity.User;
import com.jobpulse.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;

import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.Locale;
import com.jobpulse.dto.LoginRequest;
import com.jobpulse.dto.LoginResponse;
import com.jobpulse.entity.UserRole;
@Service
public class AuthService {

    private final UserRepository userRepository;
private final PasswordEncoder passwordEncoder;
private final JwtService jwtService;
private final String dummyPasswordHash;

public AuthService(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService) {

    this.userRepository = userRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;

    this.dummyPasswordHash =
            passwordEncoder.encode("dummy-password-for-verification");
}
    @Transactional
    public UserResponse register(RegisterRequest request) {

        String email = request.email().strip();

        if (userRepository.existsByEmail(email)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email is already registered"
            );
        }

        if (request.password()
                .getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must not exceed 72 UTF-8 bytes"
            );
        }

        User user = new User();

        user.setName(request.name().strip());
        user.setEmail(email);

        user.setPasswordHash(
                passwordEncoder.encode(request.password())
        );
        user.setRole(UserRole.USER);

        try {

            User savedUser =
                    userRepository.saveAndFlush(user);

            return UserResponse.fromEntity(savedUser);

        } catch (DataIntegrityViolationException ex) {

            if (ex.getMostSpecificCause()
                    instanceof SQLException sqlException
                    && "23505".equals(sqlException.getSQLState())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Email is already registered"
                );
            }

            throw ex;
        }
    }

    @Transactional(readOnly = true)
public UserResponse getCurrentUser(Long id) {

    User user = userRepository.findById(id)

            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.UNAUTHORIZED,
                            "User no longer exists"
                    )
            );

    return UserResponse.fromEntity(user);
}

    @Transactional(readOnly = true)
public LoginResponse login(LoginRequest request) {

    String email = request.email().strip();

    if (request.password()
            .getBytes(StandardCharsets.UTF_8).length > 72) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Password is too long"
        );
    }

    User user = userRepository.findByEmail(email)
            .orElse(null);

    String hash = user == null
            ? dummyPasswordHash
            : user.getPasswordHash();

    boolean matches = passwordEncoder.matches(
            request.password(),
            hash
    );

    if (user == null || !matches) {

        throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid email or password"
        );
    }

    String token = jwtService.generateToken(
        user.getId(),
        user.getRole()
);

    return new LoginResponse(

            token,

            "Bearer",

            JwtService.EXPIRATION_SECONDS,

            UserResponse.fromEntity(user)
    );
}
}