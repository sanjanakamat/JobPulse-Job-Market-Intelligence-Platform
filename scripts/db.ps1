Set-Location "$PSScriptRoot\.."

docker compose exec postgres psql -U jobpulse -d jobpulse