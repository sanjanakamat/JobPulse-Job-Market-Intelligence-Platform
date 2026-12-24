package com.jobpulse.util;

import java.util.Locale;

public final class SkillNormalizer {

    private SkillNormalizer() {
    }

    public static String normalize(String skill) {

        return skill.strip()
                .replaceAll("\\s+", " ")
                .toLowerCase(Locale.ROOT);
    }
}