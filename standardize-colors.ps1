# Standardize colors across the frontend
$rootPath = "d:\Internships\appOrigo\AdvocateUs\apps\frontend\src"

# Color mapping - old color => new color
$colorMap = @{
    # Blue variants to Primary #1a365d
    '#193569' = '#1a365d'
    '#667eea' = '#1a365d'
    '#764ba2' = '#1a365d'
    '#6366f1' = '#1a365d'
    '#8b5cf6' = '#1a365d'
    '#3b82f6' = '#1a365d'
    '#2563eb' = '#1a365d'
    '#403482' = '#1a365d'
    '#4f46e5' = '#1a365d'
    '#60a5fa' = '#1a365d'
    '#a855f7' = '#1a365d'
    '#1a6ed8' = '#1a365d'
    '#4a90a4' = '#1a365d'
    '#357a8a' = '#1a365d'
    '#87ceeb' = '#1a365d'
    '#2c5282' = '#1a365d'
    
    # Darker blue variants to darker primary
    '#1e40af' = '#153051'
    '#3730a3' = '#153051'
    '#1d4ed8' = '#153051'
    
    # Green variants to Success #10b981
    '#22c55e' = '#10b981'
    '#16a34a' = '#059669'
    '#047857' = '#059669'
    '#065f46' = '#059669'
    
    # Red variants to Error #ef4444  
    '#f87171' = '#ef4444'
    '#b91c1c' = '#dc2626'
    '#991b1b' = '#dc2626'
    
    # Pink/magenta to primary or secondary based on context
    '#ec4899' = '#9c4221'
    '#f43f5e' = '#9c4221'
}

$files = Get-ChildItem -Path $rootPath -Include "*.css","*.jsx","*.js","*.ts","*.tsx" -Recurse -File |
    Where-Object { $_.FullName -notmatch 'node_modules' }

$changedFiles = @()
$totalReplacements = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
    if (-not $content) { continue }
    
    $originalContent = $content
    $fileReplacements = 0
    
    foreach ($oldColor in $colorMap.Keys) {
        $newColor = $colorMap[$oldColor]
        $pattern = [regex]::Escape($oldColor)
        $matches = [regex]::Matches($content, $pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
        
        if ($matches.Count -gt 0) {
            $content = [regex]::Replace($content, $pattern, $newColor, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
            $fileReplacements += $matches.Count
        }
    }
    
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        $changedFiles += [PSCustomObject]@{
            File = $file.FullName.Replace($rootPath, '')
            Replacements = $fileReplacements
        }
        $totalReplacements += $fileReplacements
    }
}

Write-Host "`n=== Color Standardization Complete ===" -ForegroundColor Green
Write-Host "`nTotal files changed: $($changedFiles.Count)" -ForegroundColor Cyan
Write-Host "Total color replacements: $totalReplacements" -ForegroundColor Cyan

if ($changedFiles.Count -gt 0) {
    Write-Host "`nFiles modified:" -ForegroundColor Yellow
    $changedFiles | Sort-Object File | ForEach-Object {
        Write-Host "  $($_.File) - $($_.Replacements) replacements" -ForegroundColor White
    }
}
