param(
  [Parameter(Mandatory = $true)]
  [string]$Source,

  [string]$RimeUserDir = (Join-Path $env:APPDATA 'Rime'),
  [string]$BackupRoot = 'D:\cxstudy\bookime-data\rime-backups',
  [string]$WeaselDeployer = 'C:\Program Files\Rime\weasel-0.17.4\WeaselDeployer.exe',
  [string]$StatusFile
)

$ErrorActionPreference = 'Stop'

$sourcePath = (Resolve-Path -LiteralPath $Source).Path
if (-not (Test-Path -LiteralPath $RimeUserDir)) {
  New-Item -ItemType Directory -Path $RimeUserDir -ErrorAction Stop | Out-Null
}
if (-not (Test-Path -LiteralPath $BackupRoot)) {
  New-Item -ItemType Directory -Path $BackupRoot -ErrorAction Stop | Out-Null
}

$targetPath = Join-Path $RimeUserDir 'custom_phrase.txt'
$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupPath = Join-Path $BackupRoot "custom_phrase-$timestamp.txt"

if (Test-Path -LiteralPath $targetPath) {
  Copy-Item -LiteralPath $targetPath -Destination $backupPath -ErrorAction Stop
}

$bookTerms = [System.Collections.Generic.List[string]]::new()
$bookTermKeys = [System.Collections.Generic.HashSet[string]]::new()
foreach ($line in Get-Content -LiteralPath $sourcePath -Encoding UTF8) {
  if (-not $line.Trim()) {
    continue
  }
  $parts = $line -split "`t"
  if ($parts.Count -ge 2) {
    $key = "$($parts[0])`t$($parts[1])"
    if ($bookTermKeys.Add($key)) {
      $bookTerms.Add($line)
    }
  }
}

$bookimeBegin = '# BookIME - local book terms begin'
$bookimeEnd = '# BookIME - local book terms end'
$legacyBookime = $false
$preserved = @()
if (Test-Path -LiteralPath $targetPath) {
  $insideBookime = $false
  foreach ($line in Get-Content -LiteralPath $targetPath -Encoding UTF8) {
    if (-not $line.Trim()) {
      continue
    }
    if ($line -eq '# BookIME - local book terms') {
      $legacyBookime = $true
      $insideBookime = $true
      continue
    }
    if ($line -eq $bookimeBegin) {
      $insideBookime = $true
      continue
    }
    if ($line -eq $bookimeEnd) {
      $insideBookime = $false
      continue
    }
    if ($insideBookime) {
      continue
    }
    $preserved += $line
  }
}

$merged = @()
$merged += $bookimeBegin
$merged += $bookTerms | Sort-Object
$merged += $bookimeEnd
$merged += $preserved

$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($targetPath, (($merged -join "`n") + "`n"), $utf8NoBom)

$deployStatus = 'not-started'
if (Test-Path -LiteralPath $WeaselDeployer) {
  $process = Start-Process -FilePath $WeaselDeployer -ArgumentList '/deploy' -PassThru -ErrorAction Stop
  if ($process.WaitForExit(60000)) {
    $deployStatus = "exited:$($process.ExitCode)"
  } else {
    $deployStatus = 'timeout'
  }
}

$result = [pscustomobject]@{
  source = $sourcePath
  target = $targetPath
  backup = if (Test-Path -LiteralPath $backupPath) { $backupPath } else { $null }
  bookTerms = $bookTerms.Count
  preservedLines = $preserved.Count
  legacyBookime = $legacyBookime
  deploy = $deployStatus
}

if (-not $StatusFile) {
  $StatusFile = Join-Path $BackupRoot 'install-status.json'
}
$result | ConvertTo-Json | Set-Content -LiteralPath $StatusFile -Encoding UTF8
$result | ConvertTo-Json | Write-Output
