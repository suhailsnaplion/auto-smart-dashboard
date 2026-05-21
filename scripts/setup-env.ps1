# ============================================================
# Product Agents — Environment Setup (Windows PowerShell)
# ============================================================
#
# This script sets up the API keys needed to run the
# Product Manager and Designer agents in VS Code.
#
# Just run it — it will guide you through everything:
#
#   .\scripts\setup-env.ps1
#
# Options:
#   -Check     Only show current status, don't change anything
#
# Variables are automatically saved to Windows User Environment
# so they persist across all sessions.
#
# ============================================================

param(
    [switch]$Check
)

$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptDir
$EnvFile = Join-Path $ProjectRoot ".env"

# ── Helper Functions ─────────────────────────────────────────

function Write-Header {
    Write-Host ""
    Write-Host "=======================================================" -ForegroundColor Cyan
    Write-Host "  Product Agents — Environment Setup" -ForegroundColor Cyan
    Write-Host "=======================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  This script will help you set up the API keys needed"
    Write-Host "  to connect to Jira, Confluence, and web research tools."
    Write-Host ""
}

function Write-VarStatus {
    param(
        [string]$VarName,
        [string]$Required
    )

    $value = [Environment]::GetEnvironmentVariable($VarName, "Process")

    if ($value) {
        $len = $value.Length
        Write-Host "  ✅ ${VarName}: SET ($len chars)" -ForegroundColor Green
    }
    elseif ($Required -eq "required") {
        Write-Host "  ❌ ${VarName}: NOT SET (required)" -ForegroundColor Red
    }
    else {
        Write-Host "  ⚠️  ${VarName}: NOT SET (optional)" -ForegroundColor Yellow
    }
}

function Read-SecureValue {
    param(
        [string]$VarName,
        [string]$Description,
        [string]$HelpUrl,
        [string]$Required
    )

    Write-Host ""
    Write-Host "── $VarName ──" -ForegroundColor White
    Write-Host ""
    Write-Host "  $Description"
    Write-Host ""

    if ($HelpUrl) {
        Write-Host "  How to get it:" -ForegroundColor Cyan
        Write-Host "  $HelpUrl" -ForegroundColor DarkGray
        Write-Host ""
    }

    $current = [Environment]::GetEnvironmentVariable($VarName, "Process")
    if ($current) {
        $masked = $current.Substring(0, [Math]::Min(4, $current.Length)) + "..." + $current.Substring([Math]::Max(0, $current.Length - 4))
        Write-Host "  Current value: $masked" -ForegroundColor Green
        Write-Host ""
        $keep = Read-Host "  Keep current value? (Y/n)"
        if ([string]::IsNullOrWhiteSpace($keep) -or $keep -match '^[Yy]') {
            Write-Host "  ✅ Keeping existing value." -ForegroundColor Green
            return
        }
    }

    if ($Required -eq "required") {
        # Context-aware prompt label
        $promptLabel = switch -Wildcard ($VarName) {
            "*EMAIL*" { "email address" }
            "*TOKEN*" { "token" }
            "*KEY*"   { "key" }
            default   { "value" }
        }
        while ($true) {
            $newValue = Read-Host "  Enter your $promptLabel here"
            if (-not [string]::IsNullOrWhiteSpace($newValue)) {
                [Environment]::SetEnvironmentVariable($VarName, $newValue.Trim(), "Process")
                Write-Host "  ✅ Set!" -ForegroundColor Green
                return
            }
            Write-Host "  This value is required. Please enter it or press Ctrl+C to cancel." -ForegroundColor Red
        }
    }
    else {
        $newValue = Read-Host "  Paste your value here (or press Enter to skip)"
        if (-not [string]::IsNullOrWhiteSpace($newValue)) {
            [Environment]::SetEnvironmentVariable($VarName, $newValue.Trim(), "Process")
            Write-Host "  ✅ Set!" -ForegroundColor Green
        }
        else {
            Write-Host "  ⏩ Skipped (optional)." -ForegroundColor Yellow
        }
    }
}

# ── Interactive Setup ────────────────────────────────────────

function Start-Setup {
    Write-Host "Let's set up your API keys one by one." -ForegroundColor White
    Write-Host "You can skip optional ones by pressing Enter." -ForegroundColor DarkGray

    # 1. ATLASSIAN_EMAIL (required)
    Read-SecureValue `
        -VarName "ATLASSIAN_EMAIL" `
        -Description "Your Atlassian account email address. REQUIRED — used to authenticate with Jira and Confluence." `
        -HelpUrl "This is the email you use to log in to https://htmedia.atlassian.net" `
        -Required "required"

    # 2. ATLASSIAN_API_TOKEN (required)
    Read-SecureValue `
        -VarName "ATLASSIAN_API_TOKEN" `
        -Description "This token lets the agents connect to Jira and Confluence. It is REQUIRED — without it, nothing works." `
        -HelpUrl "1. Go to: https://id.atlassian.com/manage-profile/security/api-tokens`n  2. Click 'Create API token'`n  3. Give it a name (e.g. 'Product Agents')`n  4. Copy the token and paste it below" `
        -Required "required"

    # 3. FIGMA_API_TOKEN (optional)
    Read-SecureValue `
        -VarName "FIGMA_API_TOKEN" `
        -Description "This token lets the Designer agent connect to Figma. Required only if using the designer agent — skip otherwise." `
        -HelpUrl "1. Open Figma → click your name (top-left) → Settings → Security`n  2. Under 'Personal access tokens', click 'Generate new token'`n  3. Grant 'File content' scope, copy and paste it below" `
        -Required "optional"

    # 4. PERPLEXITY_API_KEY (optional)
    Read-SecureValue `
        -VarName "PERPLEXITY_API_KEY" `
        -Description "Perplexity is used for AI-powered web research when building PRDs (competitive analysis, market research). Optional — if not set, built-in web search is used." `
        -HelpUrl "1. Go to: https://docs.perplexity.ai/`n  2. Sign up and create an API key`n  3. Copy and paste it below" `
        -Required "optional"

    # 5. OPENAI_API_KEY (optional)
    Read-SecureValue `
        -VarName "OPENAI_API_KEY" `
        -Description "OpenAI/ChatGPT is an alternative web research engine. Used only if Perplexity is not configured. Optional — you can skip it." `
        -HelpUrl "1. Go to: https://platform.openai.com/api-keys`n  2. Click 'Create new secret key'`n  3. Copy and paste it below" `
        -Required "optional"

    # Save to .env
    Save-EnvFile
}

# ── Save .env File ───────────────────────────────────────────

function Save-EnvFile {
    Write-Host ""
    Write-Host "── Saving to .env file ──" -ForegroundColor White
    Write-Host ""

    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $atlassianEmail = [Environment]::GetEnvironmentVariable("ATLASSIAN_EMAIL", "Process")
    $atlassian = [Environment]::GetEnvironmentVariable("ATLASSIAN_API_TOKEN", "Process")
    $figma = [Environment]::GetEnvironmentVariable("FIGMA_API_TOKEN", "Process")
    $perplexity = [Environment]::GetEnvironmentVariable("PERPLEXITY_API_KEY", "Process")
    $openai = [Environment]::GetEnvironmentVariable("OPENAI_API_KEY", "Process")

    $content = @"
# ============================================================
# Product Agents — Environment Variables
# Generated by setup-env.ps1 on $timestamp
# ============================================================
# DO NOT commit this file to git (it's in .gitignore)
# To regenerate: .\scripts\setup-env.ps1
# ============================================================

# Atlassian Account Email (Jira & Confluence)
ATLASSIAN_EMAIL=$atlassianEmail

# Atlassian API Token (Jira & Confluence)
ATLASSIAN_API_TOKEN=$atlassian

# Figma API Token (Designer agent — optional)
FIGMA_API_TOKEN=$figma

# Perplexity API Key (web research — optional)
PERPLEXITY_API_KEY=$perplexity

# OpenAI API Key (web research fallback — optional)
OPENAI_API_KEY=$openai
"@

    Set-Content -Path $EnvFile -Value $content -Encoding UTF8
    Write-Host "  ✅ Saved to: $EnvFile" -ForegroundColor Green
    Write-Host "  (This file is in .gitignore — your keys stay private)" -ForegroundColor DarkGray
}

# ── Load .env (non-interactive) ──────────────────────────────

function Import-EnvFile {
    if (-not (Test-Path $EnvFile)) {
        return $false
    }

    Get-Content $EnvFile | ForEach-Object {
        $line = $_.Trim()
        if ([string]::IsNullOrWhiteSpace($line) -or $line.StartsWith("#")) { return }

        if ($line -match '^([A-Za-z_][A-Za-z0-9_]*)=(.*)$') {
            $key = $Matches[1]
            $val = $Matches[2].Trim()
            if (($val.StartsWith('"') -and $val.EndsWith('"')) -or
                ($val.StartsWith("'") -and $val.EndsWith("'"))) {
                $val = $val.Substring(1, $val.Length - 2)
            }
            if (-not [string]::IsNullOrWhiteSpace($val)) {
                [Environment]::SetEnvironmentVariable($key, $val, "Process")
            }
        }
    }
    return $true
}

# ── Persist to User Environment ──────────────────────────────

function Save-ToUserEnv {
    Write-Host ""
    Write-Host "── Saving permanently ──" -ForegroundColor White
    Write-Host ""
    Write-Host "  Saving to Windows User Environment." -ForegroundColor Cyan
    Write-Host "  This means your keys will be available every time you" -ForegroundColor DarkGray
    Write-Host "  open a new terminal — no need to run this script again." -ForegroundColor DarkGray
    Write-Host ""

    $vars = @("ATLASSIAN_EMAIL", "ATLASSIAN_API_TOKEN", "FIGMA_API_TOKEN", "PERPLEXITY_API_KEY", "OPENAI_API_KEY")
    $count = 0

    foreach ($var in $vars) {
        $value = [Environment]::GetEnvironmentVariable($var, "Process")
        if ($value) {
            [Environment]::SetEnvironmentVariable($var, $value, "User")
            $count++
        }
    }

    Write-Host "  ✅ $count variable(s) saved permanently." -ForegroundColor Green
    Write-Host ""
    Write-Host "  Next step: Close and reopen VS Code / terminal to pick them up." -ForegroundColor Cyan
    Write-Host ""
}

# ── Runtime Helpers ──────────────────────────────────────────

# Refresh PATH in the current PowerShell session from the registry
function Update-SessionPath {
    $machinePath = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
    $userPath    = [System.Environment]::GetEnvironmentVariable("Path", "User")
    $env:Path    = @($machinePath, $userPath) -join ";"

    # Bug fix #1 / #3 equivalent: also probe common Node.js install locations
    # that winget/choco may not have wired into PATH yet in this session.
    $nodeProbes = @(
        "$env:ProgramFiles\nodejs",
        "${env:ProgramFiles(x86)}\nodejs",
        "$env:APPDATA\npm"          # global npm binaries
    )
    foreach ($p in $nodeProbes) {
        if ((Test-Path "$p\node.exe" -ErrorAction SilentlyContinue) -and
            $env:Path -notlike "*$p*") {
            $env:Path = "$p;$env:Path"
            Write-Host "  ℹ️  Added to PATH: $p" -ForegroundColor DarkGray
        }
    }

    # nvm-windows stores versions under %APPDATA%\nvm\v<version>
    # Find any v20.x.x directory and add it
    $nvmRoot = "$env:APPDATA\nvm"
    if (Test-Path $nvmRoot) {
        $nvmNode20 = Get-ChildItem $nvmRoot -Filter "v20*" -Directory -ErrorAction SilentlyContinue |
                     Where-Object { Test-Path "$($_.FullName)\node.exe" } |
                     Select-Object -First 1
        if ($nvmNode20 -and $env:Path -notlike "*$($nvmNode20.FullName)*") {
            $env:Path = "$($nvmNode20.FullName);$env:Path"
            Write-Host "  ℹ️  Added nvm-windows node to PATH: $($nvmNode20.FullName)" -ForegroundColor DarkGray
        }
    }

    Write-Host "  ℹ️  PATH refreshed from system/user environment." -ForegroundColor DarkGray
}

# ── Table Output Helpers ─────────────────────────────────────

# Print one table row: Name col (40 chars) | Status col (14 chars)
function Write-TableRow {
    param(
        [string]$Name,
        [string]$StatusText,
        [string]$Color = "White"
    )
    $pn = $Name.PadRight(40)
    $ps = $StatusText.PadRight(14)
    Write-Host "  │ " -ForegroundColor Cyan -NoNewline
    Write-Host "$pn " -NoNewline
    Write-Host "│ " -ForegroundColor Cyan -NoNewline
    Write-Host "$ps" -ForegroundColor $Color -NoNewline
    Write-Host " │" -ForegroundColor Cyan
}

# Print a table row for an env var showing SET/NOT SET/SKIPPED
function Write-VarRow {
    param(
        [string]$VarName,
        [string]$Required
    )
    $value = [Environment]::GetEnvironmentVariable($VarName, "Process")
    if ($value) {
        $len = $value.Length
        Write-TableRow -Name $VarName -StatusText "SET ($($len)c)" -Color "Green"
    } elseif ($Required -eq "required") {
        Write-TableRow -Name $VarName -StatusText "NOT SET" -Color "Red"
    } else {
        Write-TableRow -Name $VarName -StatusText "SKIPPED" -Color "DarkGray"
    }
}

# Final matrix-style "Product Manager Agent is Ready" banner
function Write-MatrixReadyBanner {
    Write-Host ""
    Write-Host "  ░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░" -ForegroundColor DarkGreen
    Write-Host ""
    Write-Host "   ██████╗ ███╗   ███╗  █████╗ " -ForegroundColor Green
    Write-Host "   ██╔══██╗████╗ ████║ ██╔══██╗" -ForegroundColor Green
    Write-Host "   ██████╔╝██╔████╔██║ ███████║" -ForegroundColor Green
    Write-Host "   ██╔═══╝ ██║╚██╔╝██║ ██╔══██║" -ForegroundColor Green
    Write-Host "   ██║     ██║ ╚═╝ ██║ ██║  ██║" -ForegroundColor Green
    Write-Host "   ╚═╝     ╚═╝     ╚═╝ ╚═╝  ╚═╝" -ForegroundColor Green
    Write-Host ""
    Write-Host "  ╔════════════════════════════════════════╗" -ForegroundColor Green
    Write-Host "  ║  PRODUCT MANAGER AGENT IS READY        ║" -ForegroundColor Green
    Write-Host "  ╚════════════════════════════════════════╝" -ForegroundColor Green
    Write-Host ""
    Write-Host "  ░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░" -ForegroundColor DarkGreen
    Write-Host ""
}

# ── Runtime Installation ─────────────────────────────────────

function Install-Runtime {
    Write-Host ""
    Write-Host "── Runtime Check ──" -ForegroundColor White
    Write-Host ""

    # ── Bug fix #5: Detect OS / CPU architecture ─────────────────
    $osVer   = [System.Environment]::OSVersion.VersionString
    $arch    = [System.Runtime.InteropServices.RuntimeInformation]::ProcessArchitecture
    $archLabel = switch ($arch.ToString()) {
        "Arm64" { "ARM64 (Qualcomm / Snapdragon)" }
        "X64"   { "x86-64 (AMD/Intel)" }
        "X86"   { "x86 (32-bit)" }
        default { $arch.ToString() }
    }
    Write-Host "  Platform: Windows / $archLabel" -ForegroundColor DarkGray
    Write-Host ""

    # ── Bug fix #1: Refresh PATH + probe known install dirs      ──
    # ── BEFORE detection so winget/choco/nvm-windows binaries   ──
    # ── installed in a previous step are visible right away.    ──
    Update-SessionPath | Out-Null

    # ── Quick pre-check: are all requirements already met? ───────
    $nodeOk  = $false
    $npmOk   = $false
    $npxOk   = $false
    $nodeVer = ""
    $npmVer  = ""
    $npxVer  = ""

    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    if ($nodeCmd) {
        $nodeVer   = (& node --version 2>$null) -replace '^v', ''
        $nodeMajor = [int]($nodeVer -split '\.')[0]
        if ($nodeMajor -ge 18) { $nodeOk = $true }
    }
    $npmCmd = Get-Command npm -ErrorAction SilentlyContinue
    if ($npmCmd) {
        $npmVer   = (& npm --version 2>$null)
        $npmMajor = [int]($npmVer -split '\.')[0]
        if ($npmMajor -ge 9) { $npmOk = $true }
    }
    # Bug fix #4: check npx (bundled with npm ≥ 5.2)
    $npxCmd = Get-Command npx -ErrorAction SilentlyContinue
    if ($npxCmd) {
        $npxVer = (& npx --version 2>$null)
        $npxOk  = $true
    }

    # If all three satisfied, offer skip
    if ($nodeOk -and $npmOk -and $npxOk) {
        Write-Host "  ✅ Node.js v$nodeVer (≥ 18 required)" -ForegroundColor Green
        Write-Host "  ✅ npm v$npmVer (≥ 9 required)"       -ForegroundColor Green
        Write-Host "  ✅ npx v$npxVer"                       -ForegroundColor Green
        Write-Host ""
        $skip = Read-Host "  Runtime requirements already met. Skip to API key setup? (Y/n)"
        if ([string]::IsNullOrWhiteSpace($skip) -or $skip -match '^[Yy]') {
            Write-Host "  ✅ Skipping — runtime already configured." -ForegroundColor Green
            Write-Host ""
            return $true
        }
        Write-Host ""
    }

    # ── Node.js install / upgrade ─────────────────────────────────
    if (-not $nodeOk) {
        if ($nodeVer) {
            Write-Host "  ⚠️  Node.js v$nodeVer is too old (≥ 18 required) — upgrading..." -ForegroundColor Yellow
        } else {
            Write-Host "  ⚠️  Node.js not found — installing..." -ForegroundColor Yellow
        }

        # Bug fix #2 (Windows equivalent): nvm-windows IS a real binary so
        # Get-Command nvm works correctly — prefer it when available.
        $nvmCmd  = Get-Command nvm    -ErrorAction SilentlyContinue
        $winget  = Get-Command winget -ErrorAction SilentlyContinue
        $choco   = Get-Command choco  -ErrorAction SilentlyContinue

        if ($nvmCmd) {
            Write-Host "  Using nvm-windows → installing Node.js 20 LTS..." -ForegroundColor Cyan
            $nvmList = (& nvm list 2>$null) -join ""
            if ($nvmList -match '20\.') {
                & nvm use 20 2>$null
            } else {
                & nvm install 20
                & nvm use 20
            }
            # Refresh PATH so the newly activated node version is visible
            Update-SessionPath | Out-Null

        } elseif ($winget) {
            Write-Host "  Installing Node.js 20 LTS via WinGet ($archLabel)..." -ForegroundColor Cyan
            & winget install OpenJS.NodeJS.LTS --silent --accept-source-agreements --accept-package-agreements
            # Bug fix #3 equivalent: refresh PATH AND probe known install dir
            Update-SessionPath | Out-Null

        } elseif ($choco) {
            Write-Host "  Installing Node.js 20 LTS via Chocolatey..." -ForegroundColor Cyan
            & choco install nodejs-lts -y
            Update-SessionPath | Out-Null

        } else {
            Write-Host "  No package manager found (winget / choco / nvm-windows)." -ForegroundColor Yellow
            Write-Host "  Opening Node.js download page in your browser..." -ForegroundColor Cyan
            Start-Process "https://nodejs.org/en/download/"
            Write-Host ""
            Write-Host "  ❌ Please install Node.js ≥ 18 manually, then re-run this script." -ForegroundColor Red
            Write-Host "     winget install OpenJS.NodeJS.LTS   ← fastest once winget is available" -ForegroundColor DarkGray
            Write-Host ""
            return $false
        }

        # Re-verify after install + PATH refresh
        $nodeCmd2 = Get-Command node -ErrorAction SilentlyContinue
        if ($nodeCmd2) {
            $nodeVer   = (& node --version 2>$null) -replace '^v', ''
            $nodeMajor = [int]($nodeVer -split '\.')[0]
            if ($nodeMajor -ge 18) {
                Write-Host "  ✅ Node.js v$nodeVer installed successfully" -ForegroundColor Green
                $nodeOk = $true
            } else {
                Write-Host "  ❌ Node.js installed but still < 18 — please install v18+ manually." -ForegroundColor Red
                return $false
            }
        } else {
            Write-Host "  ❌ Node.js installation failed — please install manually: https://nodejs.org" -ForegroundColor Red
            Write-Host "     After installing, re-run: .\scripts\setup-env.ps1" -ForegroundColor DarkGray
            return $false
        }
    } else {
        Write-Host "  ✅ Node.js v$nodeVer (≥ 18 required)" -ForegroundColor Green
    }

    # ── npm check / upgrade ───────────────────────────────────────
    $npmCmd = Get-Command npm -ErrorAction SilentlyContinue
    if ($npmCmd) {
        $npmVer   = (& npm --version 2>$null)
        $npmMajor = [int]($npmVer -split '\.')[0]
        if ($npmMajor -ge 9) {
            Write-Host "  ✅ npm v$npmVer (≥ 9 required)" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  npm v$npmVer is too old (≥ 9 required) — upgrading..." -ForegroundColor Yellow
            & npm install -g npm@latest 2>$null | Select-Object -Last 2
            Update-SessionPath | Out-Null
            $npmVer = (& npm --version 2>$null)
            Write-Host "  ✅ npm upgraded to v$npmVer" -ForegroundColor Green
        }
    } else {
        Write-Host "  ❌ npm not found — it should be bundled with Node.js." -ForegroundColor Red
        Write-Host "     Re-run: .\scripts\setup-env.ps1" -ForegroundColor DarkGray
        return $false
    }

    # ── Bug fix #4: npx check ─────────────────────────────────────
    $npxCmd = Get-Command npx -ErrorAction SilentlyContinue
    if ($npxCmd) {
        $npxVer = (& npx --version 2>$null)
        Write-Host "  ✅ npx v$npxVer" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  npx not found — reinstalling npm to restore it..." -ForegroundColor Yellow
        & npm install -g npm@latest 2>$null | Select-Object -Last 2
        Update-SessionPath | Out-Null
        if (Get-Command npx -ErrorAction SilentlyContinue) {
            $npxVer = (& npx --version 2>$null)
            Write-Host "  ✅ npx v$npxVer restored" -ForegroundColor Green
        } else {
            Write-Host "  ❌ npx still missing — check your Node.js installation." -ForegroundColor Red
        }
    }

    Write-Host ""
    return $true
}

# ── Verify ───────────────────────────────────────────────────

function Test-Environment {
    # Bug fix #1 equivalent: ensure nvm-windows / winget-installed node visible
    Update-SessionPath | Out-Null

    # Bug fix #5: detect platform
    $arch      = [System.Runtime.InteropServices.RuntimeInformation]::ProcessArchitecture
    $archLabel = switch ($arch.ToString()) {
        "Arm64" { "ARM64 (Qualcomm/Snapdragon)" }
        "X64"   { "x86-64 (AMD/Intel)" }
        "X86"   { "x86 (32-bit)" }
        default { $arch.ToString() }
    }

    $sep1 = "─" * 42
    $sep2 = "─" * 16

    Write-Host ""
    Write-Host "── Setup Summary ── " -NoNewline -ForegroundColor White
    Write-Host "Windows / $archLabel" -ForegroundColor DarkGray
    Write-Host ""
    Write-Host "  ┌$sep1┬$sep2┐" -ForegroundColor Cyan
    Write-TableRow -Name "Step" -StatusText "Status" -Color "White"
    Write-Host "  ├$sep1┼$sep2┤" -ForegroundColor Cyan

    # Node.js
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    if ($nodeCmd) {
        $nodeVer   = (& node --version 2>$null) -replace '^v', ''
        $nodeMajor = [int]($nodeVer -split '\.')[0]
        if ($nodeMajor -ge 18) {
            Write-TableRow -Name "Node.js v$nodeVer (>= 18 required)" -StatusText "OK" -Color "Green"
        } else {
            Write-TableRow -Name "Node.js v$nodeVer (needs >= 18)" -StatusText "VERSION OLD" -Color "Red"
        }
    } else {
        Write-TableRow -Name "Node.js (>= 18 required)" -StatusText "NOT FOUND" -Color "Red"
    }

    # npm
    $npmCmd = Get-Command npm -ErrorAction SilentlyContinue
    if ($npmCmd) {
        $npmVer   = (& npm --version 2>$null)
        $npmMajor = [int]($npmVer -split '\.')[0]
        if ($npmMajor -ge 9) {
            Write-TableRow -Name "npm v$npmVer (>= 9 required)" -StatusText "OK" -Color "Green"
        } else {
            Write-TableRow -Name "npm v$npmVer (needs >= 9)" -StatusText "VERSION OLD" -Color "Red"
        }
    } else {
        Write-TableRow -Name "npm (>= 9 required)" -StatusText "NOT FOUND" -Color "Red"
    }

    # Bug fix #4: npx
    $npxCmd = Get-Command npx -ErrorAction SilentlyContinue
    if ($npxCmd) {
        $npxVer = (& npx --version 2>$null)
        Write-TableRow -Name "npx v$npxVer" -StatusText "OK" -Color "Green"
    } else {
        Write-TableRow -Name "npx (bundled with npm)" -StatusText "NOT FOUND" -Color "Red"
    }

    # Credentials
    Write-VarRow -VarName "ATLASSIAN_EMAIL"     -Required "required"
    Write-VarRow -VarName "ATLASSIAN_API_TOKEN" -Required "required"
    Write-VarRow -VarName "FIGMA_API_TOKEN"     -Required "optional"
    Write-VarRow -VarName "PERPLEXITY_API_KEY"  -Required "optional"
    Write-VarRow -VarName "OPENAI_API_KEY"      -Required "optional"

    # Web research engine
    $perplexity = [Environment]::GetEnvironmentVariable("PERPLEXITY_API_KEY", "Process")
    $openai     = [Environment]::GetEnvironmentVariable("OPENAI_API_KEY",     "Process")
    if ($perplexity) {
        Write-TableRow -Name "Web Research Engine" -StatusText "Perplexity AI"  -Color "Green"
    } elseif ($openai) {
        Write-TableRow -Name "Web Research Engine" -StatusText "OpenAI/ChatGPT" -Color "Yellow"
    } else {
        Write-TableRow -Name "Web Research Engine" -StatusText "Built-in"       -Color "Yellow"
    }

    # GitHub Copilot CLI
    $copilotPath = Get-Command copilot -ErrorAction SilentlyContinue
    if ($copilotPath) {
        $copilotVer = (& copilot --version 2>$null)
        if (-not $copilotVer) { $copilotVer = "unknown" }
        Write-TableRow -Name "GitHub Copilot CLI ($copilotVer)" -StatusText "OK" -Color "Green"
    } else {
        Write-TableRow -Name "GitHub Copilot CLI" -StatusText "NOT FOUND" -Color "Red"
    }

    Write-Host "  └$sep1┴$sep2┘" -ForegroundColor Cyan
    Write-Host ""

    $email = [Environment]::GetEnvironmentVariable("ATLASSIAN_EMAIL",     "Process")
    $token = [Environment]::GetEnvironmentVariable("ATLASSIAN_API_TOKEN", "Process")
    if (-not $email -or -not $token) {
        Write-Host "  ⚠️  Required credentials missing:" -ForegroundColor Red
        if (-not $email) { Write-Host "     ATLASSIAN_EMAIL is not set"     -ForegroundColor Red }
        if (-not $token) { Write-Host "     ATLASSIAN_API_TOKEN is not set" -ForegroundColor Red }
        Write-Host ""
        Write-Host "  To set up, run: .\scripts\setup-env.ps1" -ForegroundColor Cyan
        Write-Host ""
        return $false
    }

    Write-MatrixReadyBanner
    return $true
}

# ── GitHub Copilot CLI Setup ──────────────────────────────────

function Install-CopilotCli {
    Write-Host ""
    Write-Host "── GitHub Copilot CLI ──" -ForegroundColor White
    Write-Host ""
    Write-Host "  The Copilot CLI lets you use GitHub Copilot from the terminal."
    Write-Host "  Requires an active GitHub Copilot subscription." -ForegroundColor DarkGray
    Write-Host "  (Windows) Requires PowerShell v6+." -ForegroundColor DarkGray
    Write-Host ""

    $copilotCmd = Get-Command copilot -ErrorAction SilentlyContinue
    if ($copilotCmd) {
        $copilotVer = & copilot --version 2>$null
        if (-not $copilotVer) { $copilotVer = "unknown" }
        Write-Host "  ✅ Already installed ($copilotVer)" -ForegroundColor Green
        Write-Host ""
        $update = Read-Host "  Update to latest version? (y/N)"
        if ($update -match '^[Yy]') {
            Write-Host "  Updating..." -ForegroundColor Cyan
            $wingetCmd = Get-Command winget -ErrorAction SilentlyContinue
            if ($wingetCmd) {
                & winget upgrade GitHub.Copilot 2>&1 | Select-Object -Last 3
            }
            elseif (Get-Command npm -ErrorAction SilentlyContinue) {
                & npm install -g @github/copilot 2>&1 | Select-Object -Last 2
            }
            Write-Host "  ✅ Updated!" -ForegroundColor Green
        }
        else {
            Write-Host "  ✅ Keeping current version." -ForegroundColor Green
        }
        Write-Host ""
        return
    }

    Write-Host "  Not installed yet." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  Choose an install method:" -ForegroundColor Cyan
    Write-Host ""

    $hasWinget = $null -ne (Get-Command winget -ErrorAction SilentlyContinue)
    $hasNpm = $null -ne (Get-Command npm -ErrorAction SilentlyContinue)

    if ($hasWinget) {
        Write-Host "    1) WinGet (recommended for Windows)"
        Write-Host "       winget install GitHub.Copilot" -ForegroundColor DarkGray
        Write-Host ""
    }
    if ($hasNpm) {
        Write-Host "    2) npm (requires Node.js 22+)"
        Write-Host "       npm install -g @github/copilot" -ForegroundColor DarkGray
        Write-Host ""
    }
    Write-Host "    3) Download from GitHub"
    Write-Host "       https://github.com/github/copilot-cli/releases/" -ForegroundColor DarkGray
    Write-Host ""
    Write-Host "    s) Skip — install later"
    Write-Host ""

    $choice = Read-Host "  Enter choice [1/2/3/s]"
    switch ($choice) {
        "1" {
            if ($hasWinget) {
                Write-Host "  Installing via WinGet..." -ForegroundColor Cyan
                & winget install GitHub.Copilot
            }
            else {
                Write-Host "  ❌ WinGet not found. Choose another method." -ForegroundColor Red
                return
            }
        }
        "2" {
            if ($hasNpm) {
                Write-Host "  Installing via npm..." -ForegroundColor Cyan
                & npm install -g @github/copilot
            }
            else {
                Write-Host "  ❌ npm not found. Choose another method." -ForegroundColor Red
                return
            }
        }
        "3" {
            Write-Host "  Opening releases page..." -ForegroundColor Cyan
            Start-Process "https://github.com/github/copilot-cli/releases/"
            Write-Host "  Download the executable for your platform, unpack, and run." -ForegroundColor DarkGray
            Write-Host ""
            return
        }
        default {
            Write-Host "  ⏩ Skipped." -ForegroundColor Yellow
            Write-Host "  Install later: winget install GitHub.Copilot" -ForegroundColor DarkGray
            Write-Host ""
            return
        }
    }

    $copilotCheck = Get-Command copilot -ErrorAction SilentlyContinue
    if ($copilotCheck) {
        Write-Host ""
        Write-Host "  ✅ Installed!" -ForegroundColor Green
        Write-Host ""
        Write-Host "  Next step: Run 'copilot' and type '/login' to authenticate" -ForegroundColor Cyan
        Write-Host "  with your GitHub account." -ForegroundColor DarkGray
    }
    else {
        Write-Host ""
        Write-Host "  ❌ Installation may have failed. Try manually:" -ForegroundColor Red
        Write-Host "     winget install GitHub.Copilot"
    }
    Write-Host ""
}

# ── Main ─────────────────────────────────────────────────────

Write-Header

# Load existing .env if present
Import-EnvFile | Out-Null

if ($Check) {
    Test-Environment | Out-Null
}
else {
    $runtimeOk = Install-Runtime
    if (-not $runtimeOk) {
        Write-Host "❌ Runtime setup failed — fix Node.js/npm before continuing." -ForegroundColor Red
        exit 1
    }
    Start-Setup
    $ok = Test-Environment
    if ($ok) { Save-ToUserEnv }
    Install-CopilotCli
}
