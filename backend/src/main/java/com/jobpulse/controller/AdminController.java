package com.jobpulse.controller;

import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @GetMapping("/check")
    public Map<String, String> checkAccess() {

        return Map.of(
                "message", "Admin access granted"
        );
    }
}