# Apply theme color to buttons and standardize colors throughout frontend
$rootPath = "d:\Internships\appOrigo\AdvocateUs\apps\frontend\src"

# Define color replacements
$replacements = @{
    # Blues to Primary Theme
    '#3b82f6' = '#1a365d'
    '#2563eb' = '#1a365d'
    '#1e40af' = '#153051'
    '#1d4ed8' = '#153051'
    '#193569' = '#1a365d'
    '#667eea' = '#1a365d'
    '#764ba2' = '#1a365d'
    '#6366f1' = '#1a365d'
    '#8b5cf6' = '#1a365d'
    '#403482' = '#1a365d'
    '#007aff' = '#1a365d'
    '#3c72c9' = '#1a365d'
    '#1a6ed8' = '#1a365d'
    '#4a90a4' = '#1a365d'
    '#357a8a' = '#1a365d'
    '#87ceeb' = '#1a365d'
    '#2c5282' = '#1a365d'
    '#2b3856' = '#1a365d'
    '#4f46e5' = '#1a365d'
    '#60a5fa' = '#1a365d'
    '#a855f7' = '#1a365d'
    '#3730a3' = '#153051'
    
    # Greens standardized
    '#22c55e' = '#10b981'
    '#16a34a' = '#059669'
    '#047857' = '#059669'
    '#065f46' = '#059669'
    '#04785e' = '#059669'
    
    # Reds/Pinks standardized
    '#f87171' = '#ef4444'
    '#b91c1c' = '#dc2626'
    '#991b1b' = '#dc2626'
    '#ec4899' = '#9c4221'
    '#f43f5e' = '#9c4221'
}

Get-ChildItem -Path $rootPath -Include "*.css","*.jsx","*.js","*.ts","*.tsx" -Recurse -File |
    Where-Object { $_.FullName -notmatch 'node_modules' } |
    ForEach-Object {
        $file = $_
        $content = Get-Content $file.FullName -Raw -ErrorAction SilentlyContinue
        if ($content) {
            $original = $content
            foreach ($old in $replacements.Keys) {
                $new = $replacements[$old]
                $content = $content -replace [regex]::Escape($old), $new, 'IgnoreCase'
            }
            if ($content -ne $original) {
                Set-Content -Path $file.FullName -Value $content -NoNewline
                Write-Host "Updated: $($file.FullName.Replace($rootPath, ''))" -ForegroundColor Green
            }
        }
    }

Write-Host "`nColor standardization complete!" -ForegroundColor Cyan
