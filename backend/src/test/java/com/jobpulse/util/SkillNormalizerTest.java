package com.jobpulse.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class SkillNormalizerTest {

    @Test
    void shouldConvertToLowercase() {
        assertEquals(
                "java",
                SkillNormalizer.normalize("JAVA")
        );
    }

    @Test
    void shouldRemoveLeadingAndTrailingSpaces() {
        assertEquals(
                "python",
                SkillNormalizer.normalize("  Python  ")
        );
    }

    @Test
    void shouldRemoveExtraSpacesBetweenWords() {
        assertEquals(
                "spring boot",
                SkillNormalizer.normalize("Spring    Boot")
        );
    }

    @Test
    void shouldPreserveSpecialCharacters() {
        assertEquals(
                "c++",
                SkillNormalizer.normalize("C++")
        );

        assertEquals(
                "c#",
                SkillNormalizer.normalize("C#")
        );
    }

    @Test
    void shouldNotPerformHardcodedAliasResolution() {
        assertEquals(
                "springboot",
                SkillNormalizer.normalize("SpringBoot")
        );
    }
}