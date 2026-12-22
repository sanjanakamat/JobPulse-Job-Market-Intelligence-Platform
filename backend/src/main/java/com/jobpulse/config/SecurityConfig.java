package com.jobpulse.config;

import jakarta.servlet.DispatcherType;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        System.out.println("CUSTOM SECURITY CONFIG LOADED");

        http.authorizeHttpRequests(auth -> auth

            // Allow internal error dispatches
            .dispatcherTypeMatchers(
                DispatcherType.ERROR
            ).permitAll()

            // Public job explorer APIs
            .requestMatchers(
                HttpMethod.GET,
                "/api/jobs",
                "/api/jobs/**"
            ).permitAll()

            // Public health endpoints
            .requestMatchers(
                "/actuator/health",
                "/actuator/health/**"
            ).permitAll()

            // Protect all remaining endpoints
            .anyRequest().authenticated()
        )
        .httpBasic(Customizer.withDefaults());

        return http.build();
    }
}