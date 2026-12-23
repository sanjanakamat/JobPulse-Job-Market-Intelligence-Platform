package com.jobpulse.service;

import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class JwtService {

    public static final long EXPIRATION_SECONDS = 1800;

    private final JwtEncoder jwtEncoder;

    public JwtService(JwtEncoder jwtEncoder) {

        this.jwtEncoder = jwtEncoder;
    }

    public String generateToken(Long userId) {

        Instant now = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()

                .issuer("jobpulse")

                .subject(userId.toString())

                .issuedAt(now)

                .expiresAt(
                        now.plusSeconds(EXPIRATION_SECONDS)
                )

                .build();

        JwsHeader header =
                JwsHeader.with(MacAlgorithm.HS256)
                        .build();

        return jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)
        ).getTokenValue();
    }
}