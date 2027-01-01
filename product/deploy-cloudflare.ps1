<#
  Deploys Hangova behind a PERMANENT Cloudflare named tunnel.

  Usage:
    powershell -ExecutionPolicy Bypass -File deploy-cloudflare.ps1 -Hostname hangova.example.com

  What it does, in order:
    1. cloudflared tunnel login            (authorize this machine with your account)
    2. cloudflared tunnel create hangova   (create the tunnel, once)
    3. cloudflared tunnel route dns ...    (create the CNAME for your hostname)
    4. writes config, points it at the gateway on localhost:8080
    5. cloudflared tunnel run              (start it)

  The zone for -Hostname must already be active on the Cloudflare account
  you authorize with in step 1.
#>

param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)+$')]
    [string]$Hostname,

    [string]$TunnelName = 'hangova',

    [int]$LocalPort = 8080
)

$ErrorActionPreference = 'Stop'
$cloudflared = Join-Path $PSScriptRoot 'cloudflared.exe'
$cfgDir      = Join-Path $env:USERPROFILE '.cloudflared'
$cert        = Join-Path $cfgDir 'cert.pem'
$cfg         = Join-Path $cfgDir "$TunnelName.yml"

function Say($msg, $color = 'Gray') { Write-Host $msg -ForegroundColor $color }

if (-not (Test-Path $cloudflared)) { throw "cloudflared.exe not found next to this script: $cloudflared" }

# --- 0. is the stack even up? -------------------------------------------------
try {
    $probe = Invoke-WebRequest -Uri "http://localhost:$LocalPort/" -UseBasicParsing -TimeoutSec 5
    Say "gateway on :$LocalPort is up ($($probe.StatusCode))" 'Green'
} catch {
    throw "Nothing is listening on localhost:$LocalPort. Start the stack first: start-all.cmd"
}

# --- 1. authorize this machine ------------------------------------------------
if (-not (Test-Path $cert)) {
    Say "Opening Cloudflare authorization in your browser..." 'Cyan'
    Say "Pick the account that owns $Hostname, then choose the zone." 'Cyan'
    & $cloudflared tunnel login
    if (-not (Test-Path $cert)) { throw "Authorization failed - cert.pem was not created in $cfgDir" }
    Say "Authorized: $cert" 'Green'
} else {
    Say "Already authorized: $cert" 'Green'
}

# --- 2. create the tunnel if it does not exist --------------------------------
$tunnelId = $null
$list = @(& $cloudflared tunnel list -o json) -join "`n"
if ($list.Trim()) {
    $existing = $list | ConvertFrom-Json
    $hit = @($existing) | Where-Object { $_.name -eq $TunnelName } | Select-Object -First 1
    if ($hit) { $tunnelId = $hit.id }
}

if (-not $tunnelId) {
    Say "Creating tunnel '$TunnelName'..." 'Cyan'
    & $cloudflared tunnel create $TunnelName
    if ($LASTEXITCODE -ne 0) { throw "tunnel create failed" }
    $list = @(& $cloudflared tunnel list -o json) -join "`n"
    $hit = @($list | ConvertFrom-Json) | Where-Object { $_.name -eq $TunnelName } | Select-Object -First 1
    if (-not $hit) { throw "tunnel '$TunnelName' not found after creating it" }
    $tunnelId = $hit.id
}
Say "Tunnel id: $tunnelId" 'Green'

$credFile = Join-Path $cfgDir "$tunnelId.json"
if (-not (Test-Path $credFile)) { throw "credentials file missing: $credFile" }

# --- 3. DNS route (CNAME) for the hostname ------------------------------------
Say "Routing $Hostname -> tunnel '$TunnelName'..." 'Cyan'
& $cloudflared tunnel route dns $TunnelName $Hostname
if ($LASTEXITCODE -ne 0) {
    throw ("DNS route failed. Usually means the zone for '$Hostname' is not on the " +
           "account you authorized with, or is not Active yet.")
}
Say "DNS record created." 'Green'

# --- 4. config ----------------------------------------------------------------
$yaml = @"
tunnel: $tunnelId
credentials-file: $credFile
originRequest:
  httpHostHeader: localhost

ingress:
  - hostname: $Hostname
    service: http://localhost:$LocalPort
  - service: http_status:404
"@
Set-Content -Path $cfg -Value $yaml -Encoding ASCII
Say "Config written: $cfg" 'Green'

# --- 5. run -------------------------------------------------------------------
Say "" 'Gray
Say "Starting tunnel... public URL: https://$Hostname" 'Cyan'
Say "(Ctrl+C to stop. Use 'cloudflared service install --config $cfg' to keep it running at boot.)" 'DarkGray'
& $cloudflared tunnel --config $cfg run $TunnelName
