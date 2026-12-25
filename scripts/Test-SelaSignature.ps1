# Verify a file without running it. Production and test results are deliberately different.
[CmdletBinding()]
param(
  [Parameter(Mandatory)][string]$Path,
  [string]$ExpectedPublisher,
  [switch]$ExpectUnsigned
)
$ErrorActionPreference = 'Stop'
$file = Get-Item -LiteralPath $Path
if ($file.PSIsContainer -or $file.Extension -ne '.exe' -or $file.Length -eq 0) {
  throw 'Expected a non-empty Windows executable.'
}
$signature = Get-AuthenticodeSignature -LiteralPath $file.FullName
if ($ExpectUnsigned) {
  if ($signature.Status -ne 'NotSigned') { throw "Expected an unsigned test build. Got $($signature.Status)." }
  Write-Host "UNSIGNED TEST BUILD - $($file.Name)"
} else {
  if ($signature.Status -ne 'Valid' -or $signature.SignatureType -ne 'Authenticode') {
    throw "Authenticode verification failed for $($file.Name) ($($signature.Status))."
  }
  if ([string]::IsNullOrWhiteSpace($ExpectedPublisher)) { throw 'Expected publisher is missing.' }
  $publisher = $signature.SignerCertificate.GetNameInfo(
    [System.Security.Cryptography.X509Certificates.X509NameType]::SimpleName, $false)
  if ($publisher -cne $ExpectedPublisher) { throw 'The signing identity does not match.' }
  if ($null -eq $signature.TimeStamperCertificate) { throw 'Missing trusted timestamp.' }
  Write-Host "Verified $($file.Name) signed by $publisher."
}
(Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
