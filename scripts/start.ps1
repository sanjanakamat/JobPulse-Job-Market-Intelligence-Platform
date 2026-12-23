Set-Location "$PSScriptRoot\.."

docker compose up -d

if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
}

Set-Location backend

.\mvnw.cmd spring-boot:run