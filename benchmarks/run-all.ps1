Write-Host "Running Redis benchmark..."

& "$PSScriptRoot/redis-latency.ps1"

Write-Host "`nRunning PostgreSQL indexing benchmark..."

Get-Content -Raw "$PSScriptRoot/indexing.sql" |
    docker compose exec -T postgres psql -X `
    -v ON_ERROR_STOP=1 -U jobpulse -d jobpulse |
    Tee-Object -FilePath "$PSScriptRoot/indexing-results.txt"

Write-Host "`nAll benchmarks completed."