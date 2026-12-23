package com.jobpulse.controller;

import com.jobpulse.service.SkillService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
    }

    @GetMapping
    public List<String> searchSkills(

            @RequestParam(defaultValue = "")
            String search,

            @RequestParam(defaultValue = "20")
            int limit) {

        return skillService.searchSkills(search, limit);
    }
}