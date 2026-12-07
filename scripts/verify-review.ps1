param([string]$ArchivePath = (Join-Path $PSScriptRoot '../../Full-site-Aplus-implementation-review.zip'))
$ErrorActionPreference = 'Stop'
$ArchivePath = [IO.Path]::GetFullPath($ArchivePath)
$reviewRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../.local'))
$extracted = Join-Path $reviewRoot ('independent-verification-' + [guid]::NewGuid().ToString('N'))
if (Test-Path -LiteralPath $extracted) { throw 'Extraction directory must be new.' }
Expand-Archive -LiteralPath $ArchivePath -DestinationPath $extracted
$manifest = Get-Content -LiteralPath (Join-Path $extracted 'MANIFEST.json') -Raw | ConvertFrom-Json
foreach ($entry in $manifest) {
    $file = [IO.Path]::GetFullPath((Join-Path $extracted $entry.path))
    if (-not $file.StartsWith($extracted + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) { throw 'Unexpected manifest path.' }
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing: $($entry.path)" }
    if ((Get-Item -LiteralPath $file).Length -ne $entry.bytes) { throw "Size mismatch: $($entry.path)" }
    if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash.ToLowerInvariant() -ne $entry.sha256) { throw "SHA-256 mismatch: $($entry.path)" }
}
$actualCount = (Get-ChildItem -LiteralPath $extracted -Recurse -File -Force | Measure-Object).Count
if ($actualCount -ne ($manifest.Count + 1)) { throw 'Unlisted or missing file.' }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($ArchivePath)
try {
    if (($zip.Entries | Group-Object FullName | Where-Object Count -gt 1).Count) { throw 'Duplicate ZIP names.' }
    if ($zip.Entries.Count -ne $actualCount) { throw 'ZIP/extraction count mismatch.' }
} finally { $zip.Dispose() }
$digest = (Get-FileHash -LiteralPath $ArchivePath -Algorithm SHA256).Hash.ToLowerInvariant()
$expected = (Get-Content -LiteralPath ($ArchivePath + '.sha256') -Raw).Split(' ')[0].Trim()
if ($digest -ne $expected) { throw 'Outer archive SHA-256 mismatch.' }
$result = [ordered]@{ archive = $ArchivePath; method = 'Independent PowerShell Expand-Archive, .NET ZIP directory and Get-FileHash'; payloadFilesVerified = $manifest.Count; archiveEntries = $actualCount; missingFiles = 0; mismatches = 0; duplicateNames = 0; sha256 = $digest; cleanExtraction = $extracted; passed = $true }
$result | ConvertTo-Json | Set-Content -LiteralPath ($ArchivePath + '.verification.json') -Encoding utf8
$result | ConvertTo-Json
