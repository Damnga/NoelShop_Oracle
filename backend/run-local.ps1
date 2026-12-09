# Chay ung dung tren Windows: doc ../.env roi chay Maven
Set-Location $PSScriptRoot
Get-Content ..\.env | Where-Object { $_ -match '^\s*[^#].*=' } | ForEach-Object {
  $k, $v = $_ -split '=', 2; [Environment]::SetEnvironmentVariable($k.Trim(), $v.Trim())
}
mvn spring-boot:run
