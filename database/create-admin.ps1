$ErrorActionPreference = 'Stop'
$email = Read-Host 'Email admin'
$securePassword = Read-Host 'Password admin (minimal 12 karakter)' -AsSecureString
$passwordPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)

try {
    $env:PORTFOLIO_ADMIN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($passwordPointer)
    $php = Get-Command php.exe -ErrorAction SilentlyContinue
    if ($php) {
        $phpPath = $php.Source
    } elseif (Test-Path 'C:\xampp\php\php.exe') {
        $phpPath = 'C:\xampp\php\php.exe'
    } else {
        throw 'php.exe tidak ditemukan. Pastikan PHP XAMPP terpasang.'
    }

    & $phpPath (Join-Path $PSScriptRoot 'create-admin.php') $email
    if ($LASTEXITCODE -ne 0) {
        throw 'Gagal membuat akun admin.'
    }
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($passwordPointer)
    Remove-Item Env:\PORTFOLIO_ADMIN_PASSWORD -ErrorAction SilentlyContinue
    $securePassword.Dispose()
}
