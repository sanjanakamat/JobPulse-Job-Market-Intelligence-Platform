package com.jobpulse.specification;

import com.jobpulse.entity.Job;

import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class JobSpecification {

    public static Specification<Job> filter(
            String keyword,
            String city,
            String workMode,
            Integer experience) {

        return (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            // Only active jobs
            predicates.add(
                    cb.isTrue(root.get("active"))
            );

            // Keyword search
            if (keyword != null && !keyword.isBlank()) {

                String pattern = "%" +
                        escapeLike(keyword.strip()
                                .toLowerCase(Locale.ROOT))
                        + "%";

                predicates.add(cb.or(

                        cb.like(
                                cb.lower(root.get("jobTitle")),
                                pattern,
                                '\\'
                        ),

                        cb.like(
                                cb.lower(root.get("company")),
                                pattern,
                                '\\'
                        )
                ));
            }

            // City filter
            if (city != null && !city.isBlank()) {

                predicates.add(cb.equal(
                        cb.lower(root.get("city")),
                        city.strip().toLowerCase(Locale.ROOT)
                ));
            }

            // Work mode filter
            if (workMode != null && !workMode.isBlank()) {

                predicates.add(cb.equal(
                        cb.lower(root.get("workMode")),
                        workMode.strip().toLowerCase(Locale.ROOT)
                ));
            }

            // Experience filter
            if (experience != null) {

                predicates.add(
                        cb.isNotNull(root.get("expMin"))
                );

                predicates.add(
                        cb.isNotNull(root.get("expMax"))
                );

                predicates.add(
                        cb.lessThanOrEqualTo(
                                root.<Integer>get("expMin"),
                                experience
                        )
                );

                predicates.add(
                        cb.greaterThanOrEqualTo(
                                root.<Integer>get("expMax"),
                                experience
                        )
                );
            }

            return cb.and(
                    predicates.toArray(new Predicate[0])
            );
        };
    }

    private static String escapeLike(String value) {

        return value
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
    }
}