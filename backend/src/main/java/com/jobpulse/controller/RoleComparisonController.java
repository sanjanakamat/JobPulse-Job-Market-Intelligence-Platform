package com.jobpulse.controller;

import com.jobpulse.dto.RoleComparisonResponse;
import com.jobpulse.service.RoleComparisonService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class RoleComparisonController {

    private final RoleComparisonService comparisonService;

    public RoleComparisonController(
            RoleComparisonService comparisonService) {

        this.comparisonService = comparisonService;
    }

    @GetMapping("/compare")
    public RoleComparisonResponse compareRoles(
            @RequestParam String role1,
            @RequestParam String role2) {

        return comparisonService.compareRoles(
                role1, role2
        );
    }
}