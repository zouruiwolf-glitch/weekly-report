param(
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$appRoot = Split-Path -Parent $scriptDir
$workspaceRoot = Split-Path -Parent (Split-Path -Parent $appRoot)
$releaseRoot = Join-Path $workspaceRoot "releases"
$packageJsonPath = Join-Path $appRoot "package.json"
$packageJson = Get-Content $packageJsonPath -Raw | ConvertFrom-Json
$version = $packageJson.version

if (-not $version) {
  throw "Cannot read version from package.json"
}

if (-not $SkipBuild) {
  Push-Location $appRoot
  try {
    Write-Host "Building frontend..." -ForegroundColor Cyan
    npm run build
  } finally {
    Pop-Location
  }
}

$targets = @(
  @{
    Name = "windows-desktop-portable"
    Folder = "v$version-desktop-portable"
    RequiredFiles = @("README.txt")
    RequiredPatterns = @("*.exe")
  },
  @{
    Name = "kylin-uos-portable"
    Folder = "v$version-kylin-uos-portable"
    RequiredFiles = @("dist/index.html", "start-kylin.sh", "README.txt")
    RequiredPatterns = @()
  }
)

Write-Host ""
Write-Host "Checking and compressing v$version release packages..." -ForegroundColor Cyan

foreach ($target in $targets) {
  $sourceDir = Join-Path $releaseRoot $target.Folder
  if (-not (Test-Path $sourceDir)) {
    throw "Missing release folder: $sourceDir"
  }

  foreach ($relativePath in $target.RequiredFiles) {
    $requiredPath = Join-Path $sourceDir $relativePath
    if (-not (Test-Path $requiredPath)) {
      throw "$($target.Name) missing required file: $requiredPath"
    }
  }

  foreach ($pattern in $target.RequiredPatterns) {
    $matches = Get-ChildItem -Path $sourceDir -Filter $pattern -File -ErrorAction SilentlyContinue
    if (-not $matches) {
      throw "$($target.Name) missing required file pattern: $pattern"
    }
  }

  $zipPath = Join-Path $releaseRoot "$($target.Folder).zip"
  $rootZipPath = Join-Path $workspaceRoot "$($target.Folder).zip"

  if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
  }

  Compress-Archive -Path (Join-Path $sourceDir "*") -DestinationPath $zipPath -CompressionLevel Optimal
  Copy-Item $zipPath $rootZipPath -Force

  $zipInfo = Get-Item $zipPath
  if ($zipInfo.Length -le 0) {
    throw "Zip file is empty: $zipPath"
  }

  Write-Host "Created: $zipPath" -ForegroundColor Green
  Write-Host "Copied:  $rootZipPath" -ForegroundColor DarkGreen
}

Write-Host ""
Write-Host "Release zip packages are ready." -ForegroundColor Green
