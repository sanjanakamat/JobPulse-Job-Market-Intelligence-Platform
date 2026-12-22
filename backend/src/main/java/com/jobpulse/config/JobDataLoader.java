package com.jobpulse.config;

import com.jobpulse.dto.RawJobDto;
import com.jobpulse.dto.IngestionResult;
import com.jobpulse.service.JobIngestionService;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.file.Files;
import java.nio.file.Path;
import java.io.InputStream;
import java.util.List;

@Component
@ConditionalOnProperty(
        name = "jobpulse.ingestion.enabled",
        havingValue = "true"
)
public class JobDataLoader implements ApplicationRunner {

    private final JsonMapper jsonMapper;
    private final JobIngestionService ingestionService;
    private final String filePath;

    public JobDataLoader(
            JsonMapper jsonMapper,
            JobIngestionService ingestionService,
            @Value("${jobpulse.ingestion.file:src/data/jobs_raw.json}")
            String filePath) {

        this.jsonMapper = jsonMapper;
        this.ingestionService = ingestionService;
        this.filePath = filePath;
    }

    @Override
    public void run(ApplicationArguments args)
            throws Exception {

        try (InputStream input =
                     Files.newInputStream(Path.of(filePath))) {

            List<RawJobDto> rawJobs = jsonMapper.readValue(
                    input,
                    new TypeReference<List<RawJobDto>>() {}
            );

            IngestionResult result =
                    ingestionService.ingest(rawJobs);

            System.out.println("Total: " + result.total());
            System.out.println("Inserted: " + result.inserted());
            System.out.println("Updated: " + result.updated());
        }
    }
}