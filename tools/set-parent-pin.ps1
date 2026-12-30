# Sets (or changes) the Math Worlds parent PIN. Run it yourself at the PC:
#   powershell -ExecutionPolicy Bypass -File tools\set-parent-pin.ps1
# It asks for the PIN twice (nothing shows as you type; 4 digits or more, Yan 12/29/2026), keeps only a hash of it as the save service's secret
# PARENT_PIN_HASH, and needs the Cloudflare token in Documents\Claude\Secrets\cloudflare-api-token.txt. The PIN itself is
# never written to a file, shown or sent anywhere but as that hash. Changing it signs out any unlocked Parent view.
$ErrorActionPreference = 'Stop'
$read = { param($p) $s = Read-Host -AsSecureString $p; [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)) }
$a = & $read 'New parent PIN (4 digits or more)'
$b = & $read 'Type it again'
if ($a -ne $b) { Write-Host 'The two did not match. Nothing changed.'; exit 1 }
if ($a -notmatch '^[0-9]{4,40}$') { Write-Host 'Use 4 digits or more, numbers only. Nothing changed.'; exit 1 }
$sha = [Security.Cryptography.SHA256]::Create()
$hash = -join ($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes('math-worlds-parent:' + $a)) | ForEach-Object { $_.ToString('x2') })
$a = $null; $b = $null
$env:CLOUDFLARE_API_TOKEN = (Get-Content (Join-Path $env:USERPROFILE 'OneDrive\Documents\Claude\Secrets\cloudflare-api-token.txt') -Raw).Trim()
Push-Location (Join-Path $PSScriptRoot '..\worker')
try { $hash | npx --yes wrangler@4 secret put PARENT_PIN_HASH; if ($LASTEXITCODE -ne 0) { throw 'wrangler failed' } }
finally { Pop-Location; $env:CLOUDFLARE_API_TOKEN = $null }
Write-Host 'Parent PIN set. Open Math Worlds, tap Parent view and type it.'
