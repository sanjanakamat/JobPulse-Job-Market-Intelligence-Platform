$Url = "http://localhost:8080/api/analytics/overview"
$Container = "jobpulse-redis"
$CacheKey = "overview::role:"
$Iterations = 100

$Results = @()

function Measure-Request {

    $response = curl.exe -sS -o NUL `
        --max-time 15 `
        -w "%{http_code} %{time_total}" $Url

    $parts = $response.Trim() -split "\s+"

    if ($LASTEXITCODE -ne 0 -or $parts[0] -ne "200") {
        throw "API request failed: $response"
    }

    return [double]::Parse(
        $parts[1],
        [System.Globalization.CultureInfo]::InvariantCulture
    ) * 1000
}

# Warm up the Spring Boot application

Write-Host "Warming up application..."

for ($i = 0; $i -lt 10; $i++) {
    $null = Measure-Request
}

# Benchmark cache misses and cache hits

for ($i = 1; $i -le $Iterations; $i++) {

    # Delete only the analytics cache entry

    $deleted = docker exec $Container redis-cli DEL $CacheKey

    if ($LASTEXITCODE -ne 0 -or "$deleted".Trim() -ne "1") {
        throw "Expected cache key could not be deleted."
    }

    # Cache miss: backend computes analytics

    $miss = Measure-Request

    # Verify the backend recreated the cache

    $exists = docker exec $Container redis-cli EXISTS $CacheKey

    if ($LASTEXITCODE -ne 0 -or "$exists".Trim() -ne "1") {
        throw "Analytics cache was not recreated."
    }

    # Cache hit: backend retrieves cached analytics

    $hit = Measure-Request

    $Results += [PSCustomObject]@{
        Iteration = $i
        Mode = "Cache Miss"
        LatencyMs = $miss
    }

    $Results += [PSCustomObject]@{
        Iteration = $i
        Mode = "Cache Hit"
        LatencyMs = $hit
    }

    Write-Host "Iteration $i/$Iterations completed"
}

# Calculate statistics

function Get-Statistics($Mode) {

    $values = @(
        $Results |
        Where-Object { $_.Mode -eq $Mode } |
        Select-Object -ExpandProperty LatencyMs |
        Sort-Object
    )

    $count = $values.Count
    $average = ($values | Measure-Object -Average).Average

    $middle = [int][Math]::Floor($count / 2.0)

    if ($count % 2 -eq 0) {
        $median = ($values[$middle - 1] + $values[$middle]) / 2
    }
    else {
        $median = $values[$middle]
    }

    $p95Index = [int][Math]::Ceiling($count * 0.95) - 1

    return [PSCustomObject]@{
        Mode = $Mode
        Requests = $count
        AverageMs = [Math]::Round($average, 3)
        MedianMs = [Math]::Round($median, 3)
        P95Ms = [Math]::Round($values[$p95Index], 3)
        MinMs = $values[0]
        MaxMs = $values[$count - 1]
    }
}

$MissStats = Get-Statistics "Cache Miss"
$HitStats = Get-Statistics "Cache Hit"

$Reduction = (
    ($MissStats.AverageMs - $HitStats.AverageMs) /
    $MissStats.AverageMs
) * 100

$Speedup = $MissStats.AverageMs / $HitStats.AverageMs

# Display results

Write-Host "`n===== BENCHMARK RESULTS ====="

@($MissStats, $HitStats) | Format-Table -AutoSize

Write-Host "Latency reduction: $([Math]::Round($Reduction, 2))%"
Write-Host "Speedup: $([Math]::Round($Speedup, 2))x"

# Save results

$Results | Export-Csv `
    "$PSScriptRoot/redis-latency-raw.csv" `
    -NoTypeInformation

@($MissStats, $HitStats) | Export-Csv `
    "$PSScriptRoot/redis-latency-summary.csv" `
    -NoTypeInformation

Write-Host "Benchmark results saved."