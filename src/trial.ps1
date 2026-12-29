Set-Location $PSScriptRoot
. .\prepare.ps1
$lib="sdk\lib\net462\Microsoft.Web.WebView2"
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /out:Indizio4-test.exe /r:$lib.Core.dll /r:$lib.WinForms.dll /res:$lib.Core.dll,Microsoft.Web.WebView2.Core.dll /res:$lib.WinForms.dll,Microsoft.Web.WebView2.WinForms.dll /res:sdk\runtimes\win-x64\native\WebView2Loader.dll,WebView2Loader.dll /res:..\sito\index.html,site /res:phone.html,phone Life.cs Online.cs Room.cs Game.cs
if ($LASTEXITCODE) { throw "Compilazione fallita" }
