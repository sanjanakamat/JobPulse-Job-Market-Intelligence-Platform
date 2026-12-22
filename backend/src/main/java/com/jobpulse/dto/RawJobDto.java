package com.jobpulse.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigDecimal;
import java.util.List;

public record RawJobDto(

    @JsonProperty("job_title")
    String jobTitle,

    @JsonProperty("role_category")
    String roleCategory,

    String company,

    @JsonProperty("raw_location")
    String rawLocation,

    String city,

    @JsonProperty("work_mode")
    String workMode,

    @JsonProperty("exp_min")
    Integer expMin,

    @JsonProperty("exp_max")
    Integer expMax,

    @JsonProperty("sal_min_lpa")
    BigDecimal salMinLpa,

    @JsonProperty("sal_max_lpa")
    BigDecimal salMaxLpa,

    String source,

    @JsonProperty("job_url")
    String jobUrl,

    List<String> skills

) {}