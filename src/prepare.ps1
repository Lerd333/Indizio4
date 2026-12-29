$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (!(Test-Path 'sdk/lib/net462/Microsoft.Web.WebView2.Core.dll')) {
    $version = '1.0.2903.40'
    $expected = 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'
    Invoke-WebRequest -UseBasicParsing -Uri "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile sdk.zip
    if ((Get-FileHash sdk.zip).Hash -ne $expected) { throw 'SDK non verificato' }
    Expand-Archive -Path sdk.zip -DestinationPath sdk -Force
}
node build.js
if ($LASTEXITCODE) {throw 'Build HTML non riuscita'}