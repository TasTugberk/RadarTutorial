# EW Tutorial - local web server for Windows.
# Uses only what ships with Windows (PowerShell + .NET HttpListener): no Node.js, no install.
# Serves the files in .\app on http://localhost:<port>/ and opens the browser.

$ErrorActionPreference = 'Stop'

$base = if ($env:EW_ROOT) { $env:EW_ROOT } elseif ($PSScriptRoot) { $PSScriptRoot } else { (Get-Location).Path }
$root = [System.IO.Path]::GetFullPath((Join-Path $base 'app'))
if (-not (Test-Path (Join-Path $root 'index.html'))) {
  Write-Host "Cannot find the tutorial files in: $root" -ForegroundColor Red
  Write-Host "Extract the whole zip first, then run the start file from the extracted folder."
  Read-Host 'Press Enter to close'
  exit 1
}

$types = @{
  '.html' = 'text/html; charset=utf-8'; '.htm' = 'text/html; charset=utf-8'
  '.js' = 'text/javascript; charset=utf-8'; '.mjs' = 'text/javascript; charset=utf-8'
  '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json; charset=utf-8'
  '.txt' = 'text/plain; charset=utf-8'; '.map' = 'application/json; charset=utf-8'
  '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.jpeg' = 'image/jpeg'
  '.gif' = 'image/gif'; '.webp' = 'image/webp'; '.ico' = 'image/x-icon'
  '.woff' = 'font/woff'; '.woff2' = 'font/woff2'; '.ttf' = 'font/ttf'
}

# A fixed port keeps the browser's saved progress (it is stored per address). Fall back to the next ones if busy.
$listener = $null
$port = 0
foreach ($p in 8173..8183) {
  $l = New-Object System.Net.HttpListener
  $l.Prefixes.Add("http://localhost:$p/")
  try { $l.Start(); $listener = $l; $port = $p; break } catch { $l.Close() }
}
if (-not $listener) {
  Write-Host 'Ports 8173-8183 are all in use. Close other copies of the tutorial and try again.' -ForegroundColor Red
  Read-Host 'Press Enter to close'
  exit 1
}

function Resolve-File([string]$urlPath) {
  $rel = [System.Uri]::UnescapeDataString($urlPath).TrimStart('/').Replace('/', '\')
  $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
  # Only files inside the app folder ("app\" plus separator, so a sibling such as "app2" does not match).
  $inside = $full.Equals($root, [System.StringComparison]::OrdinalIgnoreCase) -or
    $full.StartsWith($root.TrimEnd('\') + '\', [System.StringComparison]::OrdinalIgnoreCase)
  if (-not $inside) { return $null }
  if (Test-Path -LiteralPath $full -PathType Leaf) { return $full }
  foreach ($c in @((Join-Path $full 'index.html'), "$full.html")) {
    if (Test-Path -LiteralPath $c -PathType Leaf) { return $c }
  }
  return $null
}

$url = "http://localhost:$port/learn/lessons/"
Write-Host ''
Write-Host "  EW Tutorial is running at $url" -ForegroundColor Green
Write-Host '  Keep this window open while you use the tutorial. Close it (or press Ctrl+C) to stop.'
Write-Host ''
Start-Process $url

try {
  while ($listener.IsListening) {
    $async = $listener.BeginGetContext($null, $null)
    while (-not $async.AsyncWaitHandle.WaitOne(500)) { }
    $ctx = $listener.EndGetContext($async)
    $res = $ctx.Response
    try {
      $file = Resolve-File $ctx.Request.Url.AbsolutePath
      if ($file) {
        $res.StatusCode = 200
      } else {
        $res.StatusCode = 404
        $file = Join-Path $root '404.html'
      }
      $ext = [System.IO.Path]::GetExtension($file).ToLowerInvariant()
      $res.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
      $res.Headers.Add('Cache-Control', 'no-cache')
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $res.ContentLength64 = $bytes.Length
      if ($ctx.Request.HttpMethod -ne 'HEAD') { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
    } catch {
      try { $res.StatusCode = 500 } catch { }
    } finally {
      try { $res.OutputStream.Close() } catch { }
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}
