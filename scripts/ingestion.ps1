Set-Location "$PSScriptRoot\.."

docker compose up -d

if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Set-Location backend

.\mvnw.cmd spring-boot:run "-Dspring-boot.run.arguments=--jobpulse.ingestion.enabled=true --jobpulse.ingestion.file=../scraper-worker/data/naukri_processed.json"