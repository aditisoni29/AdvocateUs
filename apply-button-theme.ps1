# Apply theme color to all buttons throughout the frontend
$rootPath = "d:\Internships\appOrigo\AdvocateUs\apps\frontend\src"
$themeColor = "#1a365d"
$themeColorHover = "#153051"

# Colors to replace for buttons (excluding semantic colors)
$buttonColorsToReplace = @(
    '#3b82f6', '#2563eb', '#1e40af', '#1d4ed8',  # Blue variants
    '#007aff', '#3c72c9',                          # Other blues
    '#667eea', '#764ba2', '#6366f1', '#8b5cf6',   # Purple/indigo
    '#403482', '#193569', '#2b3856',               # Dark blue variants
    '#1a6ed8', '#4a90a4', '#357a8a'                # Light blue variants
)

$buttonColorsHoverToReplace = @(
    '#1e40af', '#1d4ed8', '#3730a3'                # Darker blues for hover states
)

$files = Get-ChildItem -Path $rootPath -Include "*.css","*.module.css" -Recurse -File |
    Where-Object { $_.FullName -notmatch 'node_modules' }

$changedFiles = @()
$totalReplacements = 0

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
    if (-not $content) { continue }
    
    $originalContent = $content
    $fileReplacements = 0
    
    # Replace button-related colors
    # Look for button/btn class names followed by background-color
    foreach ($oldColor in $buttonColorsToReplace) {
        # Case insensitive regex pattern
        $pattern = [regex]::Escape($oldColor)
        
        # Check if this color appears in a button-related context
        $lines = $content -split "`n"
        $inButtonContext = $false
        $newLines = @()
        
        for ($i = 0; $i < $lines.Count; $i++) {
            $line = $lines[$i]
            
            # Check if we're in a button context (within 5 lines before)
            if ($i -gt 0) {
                $previousLines = $lines[([Math]::Max(0, $i-5))..$i] -join " "
                if ($previousLines -match '(\.btn|button|\.add-|\.submit-|\.save-|\.primary|\.action|\.cta)') {
                    $inButtonContext = $true
                } else {
                    $inButtonContext = $false
                }
            }
            
            # Replace color if in button context
            if ($inButtonContext -and $line -match "background-color:\s*$pattern") {
                $line = $line -replace $pattern, $themeColor
                $fileReplacements++
            }
            
            $newLines += $line
        }
        
        $content = $newLines -join "`n"
    }
    
    # Replace hover state colors
    foreach ($oldColor in $buttonColorsHoverToReplace) {
        $pattern = [regex]::Escape($oldColor)
        $lines = $content -split "`n"
        $newLines = @()
        
        for ($i = 0; $i < $lines.Count; $i++) {
            $line = $lines[$i]
            
            # Check if this is a hover state
            if ($i -gt 0) {
                $previousLines = $lines[([Math]::Max(0, $i-5))..$i] -join " "
                if ($previousLines -match ':hover|:active|:focus') {
                    if ($line -match "background-color:\s*$pattern") {
                        $line = $line -replace $pattern, $themeColorHover
                        $fileReplacements++
                    }
                }
            }
            
            $newLines += $line
        }
        
        $content = $newLines -join "`n"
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

Write-Host "`n=== Button Theme Color Applied ===" -ForegroundColor Green
Write-Host "`nTheme Color: $themeColor" -ForegroundColor Cyan
Write-Host "Hover Color: $themeColorHover" -ForegroundColor Cyan
Write-Host "`nTotal files changed: $($changedFiles.Count)" -ForegroundColor Yellow
Write-Host "Total replacements: $totalReplacements" -ForegroundColor Yellow

if ($changedFiles.Count -gt 0) {
    Write-Host "`nModified files:" -ForegroundColor White
    $changedFiles | Sort-Object File | ForEach-Object {
        Write-Host "  $($_.File) - $($_.Replacements) changes" -ForegroundColor Gray
    }
}
