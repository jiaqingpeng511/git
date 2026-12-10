param(
  [Parameter(Mandatory = $true)]
  [string]$DefinitionsLua,

  [string]$RimeUserDir = (Join-Path $env:APPDATA 'Rime'),
  [string]$BackupRoot = 'D:\cxstudy\bookime-data\rime-backups',
  [string]$WeaselDeployer = 'C:\Program Files\Rime\weasel-0.17.4\WeaselDeployer.exe',
  [string]$SchemaId = 'luna_pinyin_simp',
  [string]$StatusFile
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path $PSScriptRoot -Parent
$commentModuleSource = Join-Path $projectRoot 'rime\bookime_comment.lua'
$rimeBridgeSource = Join-Path $projectRoot 'rime\rime-bookime.lua'

$definitionsPath = (Resolve-Path -LiteralPath $DefinitionsLua).Path
foreach ($required in @($commentModuleSource, $rimeBridgeSource)) {
  if (-not (Test-Path -LiteralPath $required)) {
    throw "Missing installer resource: $required"
  }
}

if (-not (Test-Path -LiteralPath $RimeUserDir)) {
  New-Item -ItemType Directory -Path $RimeUserDir -ErrorAction Stop | Out-Null
}
if (-not (Test-Path -LiteralPath $BackupRoot)) {
  New-Item -ItemType Directory -Path $BackupRoot -ErrorAction Stop | Out-Null
}

$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$backupDir = Join-Path $BackupRoot "definitions-$timestamp"
New-Item -ItemType Directory -Path $backupDir -ErrorAction Stop | Out-Null

$luaDir = Join-Path $RimeUserDir 'lua'
if (-not (Test-Path -LiteralPath $luaDir)) {
  New-Item -ItemType Directory -Path $luaDir -ErrorAction Stop | Out-Null
}

$definitionsTarget = Join-Path $luaDir 'bookime_defs.lua'
$commentModuleTarget = Join-Path $luaDir 'bookime_comment.lua'
$rimeLuaPath = Join-Path $RimeUserDir 'rime.lua'
$schemaPatchPath = Join-Path $RimeUserDir "$SchemaId.custom.yaml"

foreach ($path in @($definitionsTarget, $commentModuleTarget, $rimeLuaPath, $schemaPatchPath)) {
  if (Test-Path -LiteralPath $path) {
    Copy-Item -LiteralPath $path -Destination (Join-Path $backupDir ([System.IO.Path]::GetFileName($path))) -ErrorAction Stop
  }
}

Copy-Item -LiteralPath $definitionsPath -Destination $definitionsTarget -Force -ErrorAction Stop
Copy-Item -LiteralPath $commentModuleSource -Destination $commentModuleTarget -Force -ErrorAction Stop

$beginMarker = '-- BookIME definition comments begin'
$endMarker = '-- BookIME definition comments end'
$bridge = Get-Content -LiteralPath $rimeBridgeSource -Raw -Encoding UTF8
$rimeLua = if (Test-Path -LiteralPath $rimeLuaPath) {
  Get-Content -LiteralPath $rimeLuaPath -Raw -Encoding UTF8
} else {
  ''
}
$rimeLua = [regex]::Replace(
  $rimeLua,
  "(?s)-- BookIME definition comments begin.*?-- BookIME definition comments end\r?\n?",
  ''
).TrimEnd()
$combinedRimeLua = if ($rimeLua) { "$rimeLua`n`n$bridge" } else { $bridge }
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText($rimeLuaPath, $combinedRimeLua, $utf8NoBom)

$schemaBlock = @"
  # BookIME definition comments begin
  engine/filters/+:
    - lua_filter@bookime_comment_filter
  # BookIME definition comments end
"@
if (-not (Test-Path -LiteralPath $schemaPatchPath)) {
  [System.IO.File]::WriteAllText($schemaPatchPath, "patch:`n$schemaBlock`n", $utf8NoBom)
} else {
  $schemaText = Get-Content -LiteralPath $schemaPatchPath -Raw -Encoding UTF8
  if ($schemaText -notmatch 'bookime_comment_filter') {
    if ($schemaText -match '(?m)^  engine/filters/\+:') {
      throw "Existing schema patch already defines engine/filters/+. Add lua_filter@bookime_comment_filter manually: $schemaPatchPath"
    }
    if ($schemaText -notmatch '(?m)^patch:\s*$') {
      throw "Cannot merge BookIME filter into schema patch: $schemaPatchPath"
    }
    [System.IO.File]::WriteAllText(
      $schemaPatchPath,
      "$($schemaText.TrimEnd())`n$schemaBlock`n",
      $utf8NoBom
    )
  }
}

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
  definitions = $definitionsTarget
  commentModule = $commentModuleTarget
  rimeLua = $rimeLuaPath
  schemaPatch = $schemaPatchPath
  backupDir = $backupDir
  deploy = $deployStatus
}

if (-not $StatusFile) {
  $StatusFile = Join-Path $BackupRoot 'definitions-install-status.json'
}
$result | ConvertTo-Json | Set-Content -LiteralPath $StatusFile -Encoding UTF8
$result | ConvertTo-Json | Write-Output
