$env:WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS="--remote-debugging-port=19482"
$env:WEBVIEW2_USER_DATA_FOLDER=Join-Path $env:TEMP "Indizio4-test-stable"
$proc=Start-Process ..\Indizio4.exe -WindowStyle Hidden -PassThru
Start-Sleep -Seconds 2
try {
node qr-test.cjs $args[0]
if ($LASTEXITCODE) {throw "Test fallito"}
} finally {
$proc.Refresh(); $null=$proc.CloseMainWindow(); if(!$proc.WaitForExit(3000)){Stop-Process -Id $proc.Id}
}

