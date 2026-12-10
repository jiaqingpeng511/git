param(
  [Parameter(Mandatory = $true)]
  [string]$InputPdf,

  [Parameter(Mandatory = $true)]
  [string]$OutputDirectory,

  [int]$PageStart = 1,
  [int]$PageEnd = 0,
  [int]$DestinationWidth = 1600,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Runtime.WindowsRuntime

$winRtTypes = @(
  '[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]',
  '[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime]',
  '[Windows.Data.Pdf.PdfPageRenderOptions,Windows.Data.Pdf,ContentType=WindowsRuntime]',
  '[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]',
  '[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]',
  '[Windows.Graphics.Imaging.SoftwareBitmap,Windows.Graphics.Imaging,ContentType=WindowsRuntime]',
  '[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]',
  '[Windows.Media.Ocr.OcrResult,Windows.Foundation,ContentType=WindowsRuntime]',
  '[Windows.Globalization.Language,Windows.Globalization,ContentType=WindowsRuntime]'
)

foreach ($typeExpression in $winRtTypes) {
  Invoke-Expression "$typeExpression | Out-Null"
}

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() |
  Where-Object {
    $_.Name -eq 'AsTask' -and
    $_.IsGenericMethod -and
    $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
  } |
  Select-Object -First 1)

$asTaskAction = ([System.WindowsRuntimeSystemExtensions].GetMethods() |
  Where-Object {
    $_.Name -eq 'AsTask' -and
    -not $_.IsGenericMethod -and
    $_.GetParameters().Count -eq 1 -and
    $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'
  } |
  Select-Object -First 1)

if (-not $asTaskGeneric -or -not $asTaskAction) {
  throw 'Windows Runtime async adapters are unavailable.'
}

function Wait-WinRtOperation {
  param(
    $Operation,
    [Type]$ResultType
  )

  $task = $asTaskGeneric.MakeGenericMethod($ResultType).Invoke($null, @($Operation))
  $task.Wait()
  return $task.Result
}

function Wait-WinRtAction {
  param($Operation)

  $task = $asTaskAction.Invoke($null, @($Operation))
  $task.Wait()
}

function Remove-OcrCharacterSpacing {
  param([string]$Text)

  $clean = $Text
  $clean = $clean -replace '(?<=[\p{IsCJKUnifiedIdeographs}])[ \t]+(?=[\p{IsCJKUnifiedIdeographs}])', ''
  $clean = $clean -replace '(?<=[\p{IsCJKUnifiedIdeographs}])[ \t]+(?=[\uFF0C\u3002\uFF1B\uFF1A\uFF01\uFF1F\u3001\uFF09\u300B\u300D\u300F\u3011])', ''
  $clean = $clean -replace '(?<=[\uFF08\u300A\u300C\u300E\u3010])[ \t]+(?=[\p{IsCJKUnifiedIdeographs}])', ''
  $clean = $clean -replace '(?<=[\uFF0C\u3002\uFF1B\uFF1A\uFF01\uFF1F\u3001])(?=[\p{IsCJKUnifiedIdeographs}])', ''
  return $clean
}

$inputPath = (Resolve-Path -LiteralPath $InputPdf).Path
if (-not (Test-Path -LiteralPath $OutputDirectory)) {
  New-Item -ItemType Directory -Path $OutputDirectory -ErrorAction Stop | Out-Null
}
$outputPath = (Resolve-Path -LiteralPath $OutputDirectory).Path

$file = Wait-WinRtOperation -Operation (
  [Windows.Storage.StorageFile]::GetFileFromPathAsync($inputPath)
) -ResultType ([Windows.Storage.StorageFile])

$document = Wait-WinRtOperation -Operation (
  [Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)
) -ResultType ([Windows.Data.Pdf.PdfDocument])

$totalPages = $document.PageCount
if ($PageEnd -le 0 -or $PageEnd -gt $totalPages) {
  $PageEnd = $totalPages
}
if ($PageStart -lt 1 -or $PageStart -gt $PageEnd) {
  throw "Invalid page range: $PageStart-$PageEnd"
}

$language = [Windows.Globalization.Language]::new('zh-Hans-CN')
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($language)
if (-not $engine) {
  throw 'Windows Simplified Chinese OCR is not available.'
}

$utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$manifestPages = @()
$startedAt = Get-Date

for ($pageNumber = $PageStart; $pageNumber -le $PageEnd; $pageNumber += 1) {
  $pageFile = Join-Path $outputPath ('page-{0:D4}.txt' -f $pageNumber)
  if ((Test-Path -LiteralPath $pageFile) -and -not $Force) {
    Write-Output ('skip page={0} existing={1}' -f $pageNumber, $pageFile)
    continue
  }

  $page = $document.GetPage($pageNumber - 1)
  $stream = [Windows.Storage.Streams.InMemoryRandomAccessStream]::new()
  $options = [Windows.Data.Pdf.PdfPageRenderOptions]::new()
  $options.DestinationWidth = $DestinationWidth

  Wait-WinRtAction -Operation ($page.RenderToStreamAsync($stream, $options))
  $stream.Seek(0)

  $decoder = Wait-WinRtOperation -Operation (
    [Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)
  ) -ResultType ([Windows.Graphics.Imaging.BitmapDecoder])

  $bitmap = Wait-WinRtOperation -Operation (
    $decoder.GetSoftwareBitmapAsync()
  ) -ResultType ([Windows.Graphics.Imaging.SoftwareBitmap])

  $result = Wait-WinRtOperation -Operation (
    $engine.RecognizeAsync($bitmap)
  ) -ResultType ([Windows.Media.Ocr.OcrResult])

  $rawText = ($result.Lines | ForEach-Object { $_.Text }) -join "`n"
  $cleanText = Remove-OcrCharacterSpacing -Text $rawText
  [System.IO.File]::WriteAllText($pageFile, $cleanText, $utf8NoBom)

  $manifestPages += [pscustomobject]@{
    page = $pageNumber
    file = [System.IO.Path]::GetFileName($pageFile)
    characters = $cleanText.Length
    lines = @($result.Lines).Count
    width = $decoder.PixelWidth
    height = $decoder.PixelHeight
  }

  Write-Output (
    'page={0}/{1} chars={2} file={3}' -f
      $pageNumber,
      $totalPages,
      $cleanText.Length,
      $pageFile
  )
}

$manifest = [pscustomobject]@{
  input = $inputPath
  totalPages = $totalPages
  startPage = $PageStart
  endPage = $PageEnd
  destinationWidth = $DestinationWidth
  startedAt = $startedAt.ToString('o')
  finishedAt = (Get-Date).ToString('o')
  pages = $manifestPages
}

$manifestPath = Join-Path $outputPath 'manifest.json'
$manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $manifestPath -Encoding UTF8
Write-Output "manifest=$manifestPath"
