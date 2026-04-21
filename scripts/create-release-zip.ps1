# PowerShell 脚本：创建分发压缩包
# 用法：双击运行或右键选择"使用 PowerShell 运行"

$ErrorActionPreference = "Stop"

# 获取脚本所在目录
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptDir
$releaseDir = Join-Path $projectRoot "release"
$outputFile = Join-Path $projectRoot "weekly-report-v2.5-web.zip"

# 切换到 release 目录
Set-Location $releaseDir

Write-Host "正在创建压缩包..." -ForegroundColor Cyan

# 删除已存在的压缩包（如果存在）
if (Test-Path $outputFile) {
    Remove-Item $outputFile -Force
}

# 使用 Compress-Archive 创建压缩包
Compress-Archive -Path "*" -DestinationPath $outputFile -CompressionLevel Optimal

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "✅ 压缩包创建成功！" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "输出文件: $outputFile" -ForegroundColor White
Write-Host ""
Write-Host "压缩包内容:" -ForegroundColor Cyan

# 显示压缩包内容
Get-ChildItem -Recurse | Where-Object { $_.FullName -notlike "*\.git*" } | ForEach-Object {
    $indent = "  "
    if ($_.PSIsContainer) {
        Write-Host "$indent📁 $($_.Name)/" -ForegroundColor Yellow
    } else {
        Write-Host "$indent📄 $($_.Name)" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "按任意键退出..." -ForegroundColor DarkGray
$x = $host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")