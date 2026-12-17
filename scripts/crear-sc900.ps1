# Creates the SC-900 exam and its topics in a running TestMaker (docker compose up).
# Usage:  powershell -ExecutionPolicy Bypass -File scripts\crear-sc900.ps1
param([string]$Api = "http://127.0.0.1:8000")
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$seed = Get-Content -Raw -Encoding UTF8 (Join-Path $root "backend\app\seed_data\sc900.json") | ConvertFrom-Json

function Send-Json($method, $url, $obj) {
  $bytes = [System.Text.Encoding]::UTF8.GetBytes(($obj | ConvertTo-Json -Depth 5))
  Invoke-RestMethod -Method $method -Uri $url -Body $bytes -ContentType "application/json; charset=utf-8"
}

$base = "$Api/api"
$existing = Invoke-RestMethod "$base/exams"
if ($existing | Where-Object { $_.code -eq $seed.code }) {
  Write-Host "SC-900 already exists. Nothing to do."; exit 0
}
$examBody = [ordered]@{
  code = $seed.code; name = $seed.name; provider = $seed.provider
  passing_score = $seed.passing_score; max_score = $seed.max_score
  duration_minutes = $seed.duration_minutes; outline_version = $seed.outline_version
}
$exam = Send-Json Post "$base/exams" $examBody
$i = 0
foreach ($dom in $seed.topics) {
  $parent = Send-Json Post "$base/exams/$($exam.id)/topics" ([ordered]@{
    name = $dom.name; weight_min = $dom.weight_min; weight_max = $dom.weight_max; position = $i })
  $j = 0
  foreach ($child in $dom.children) {
    Send-Json Post "$base/exams/$($exam.id)/topics" ([ordered]@{
      name = $child; parent_id = $parent.id; position = $j }) | Out-Null
    $j++
  }
  $i++
}
Write-Host "SC-900 created (id $($exam.id)) with $i domains. Now import ejemplos\SC-900-preguntas.md"
