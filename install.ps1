# Universal Agents Workflow - Thin Installer Bootstrapper (PowerShell)
# Usage: .\install.ps1 [TARGET_DIR] [-Mode team|local|stealth|hybrid] [-Yes] [-Update]
[CmdletBinding()]
param (
    [Parameter(Position = 0)][string]$Target = "",
    [Parameter()][ValidateSet("team", "local", "stealth", "hybrid", "")][string]$Mode = "",
    [Parameter()][alias("y")][switch]$Yes = $false,
    [Parameter()][alias("u")][switch]$Update = $false,
    [Parameter()][alias("h")][switch]$Help = $false
)

$ErrorActionPreference = "Stop"
if ($Help) {
    Write-Host "Universal Agents Workflow - Installer`nUsage: .\install.ps1 [TARGET_DIR] [-Target <path>] [-Mode team|local|stealth|hybrid] [-Yes|-y] [-Update|-u]"
    exit 0
}

$RepoUrl = "https://github.com/ahauy/universal-agents-workflow.git"
$SourceDir = $PSScriptRoot; $CleanupTmp = $false; $TmpDir = ""
$SparsePatterns = @(
    "/.agents/", "!/.agents/scripts/test/", "!/.agents/evaluations/",
    "!/.agents/scripts/check-framework.mjs", "!/.agents/scripts/eval-context.mjs",
    "!/.agents/scripts/measure-skill-index.mjs", "!/.agents/scripts/validate-agents.py", "!/.agents/scripts/verify-fast.mjs",
    "/.specify/", "/adr/adr-template.md", "/docs/architecture/", "/.github/copilot-instructions.md",
    "/CONTEXT.md", "/AGENTS.md", "/GEMINI.md", "/CLAUDE.md", "/version.json", "/optional-stack-skills/"
)

function Invoke-FrameworkClone([string]$Url, [string]$Dest) {
    $prevPref = $ErrorActionPreference; $ErrorActionPreference = "Continue"
    try {
        git clone --depth=1 --filter=blob:none --no-checkout $Url $Dest 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) { git -C $Dest sparse-checkout set --no-cone @SparsePatterns 2>$null | Out-Null }
        if ($LASTEXITCODE -eq 0) { git -C $Dest checkout 2>$null | Out-Null }
        if ($LASTEXITCODE -ne 0) {
            if (Test-Path $Dest) { Remove-Item -Path $Dest -Recurse -Force -ErrorAction SilentlyContinue }
            git clone --depth=1 $Url $Dest 2>$null | Out-Null
            if ($LASTEXITCODE -ne 0) { throw "Git clone failed for $Url" }
        }
    } finally { $ErrorActionPreference = $prevPref }
}

try {
    if ([string]::IsNullOrWhiteSpace($SourceDir) -or -not (Test-Path (Join-Path $SourceDir ".agents"))) {
        $TmpDir = Join-Path $env:TEMP ("uaw-install-" + [System.Guid]::NewGuid().ToString("N"))
        New-Item -ItemType Directory -Path $TmpDir -Force | Out-Null
        Invoke-FrameworkClone $RepoUrl $TmpDir
        $SourceDir = $TmpDir
        $CleanupTmp = $true
    }

    $CurrentLocation = (Get-Location).Path
    if ([string]::IsNullOrWhiteSpace($Target)) {
        if ($Yes) {
            $Target = $CurrentLocation
        } else {
            $userInput = Read-Host "Target project path [$CurrentLocation]"
            $Target = if ([string]::IsNullOrWhiteSpace($userInput)) { $CurrentLocation } else { $userInput }
        }
    }

    if (-not (Test-Path $Target)) {
        Write-Error "Target directory not found: $Target"
        exit 1
    }
    $Target = (Resolve-Path $Target).Path
    if (-not $CleanupTmp -and ($Target -eq $SourceDir)) {
        Write-Host "Target matches framework source directory; nothing to install."
        exit 0
    }

    $enginePath = Join-Path $SourceDir ".agents/scripts/update-engine.py"
    $pythonCmd = Get-Command python3 -ErrorAction SilentlyContinue
    if (-not $pythonCmd) { $pythonCmd = Get-Command python -ErrorAction SilentlyContinue }
    if (-not $pythonCmd -or -not (Test-Path $enginePath)) {
        throw "Python and update-engine.py are required for safe installation."
    }

    if (-not $Update -and [string]::IsNullOrWhiteSpace($Mode)) {
        if ($Yes) {
            $Mode = "local"
        } else {
            Write-Host "Git mode: 1) team  2) local [default]  3) stealth  4) hybrid"
            do {
                $choice = Read-Host "Select mode [1/2/3/4] (default 2)"
                if ([string]::IsNullOrWhiteSpace($choice)) { $choice = "2" }
                switch ($choice) {
                    "1" { $Mode = "team" }
                    "team" { $Mode = "team" }
                    "2" { $Mode = "local" }
                    "local" { $Mode = "local" }
                    "3" { $Mode = "stealth" }
                    "stealth" { $Mode = "stealth" }
                    "4" { $Mode = "hybrid" }
                    "hybrid" { $Mode = "hybrid" }
                    default { Write-Host "Invalid mode; choose 1, 2, 3, or 4." }
                }
            } while ([string]::IsNullOrWhiteSpace($Mode))
        }
    }

    $engineArgs = if ($Update) {
        @("--apply", "--target", $Target)
    } else {
        @("--sync", "--source", $SourceDir, "--target", $Target, "--git-mode", $Mode, "--detect-packs", "--installer-paths")
    }
    if ($Yes) { $engineArgs += "--yes" }
    & $pythonCmd.Source $enginePath @engineArgs
    if ($LASTEXITCODE -ne 0) {
        throw "Installation partial or rejected (exit $LASTEXITCODE); inspect phase results and retry."
    }
}
finally {
    if ($CleanupTmp -and (Test-Path $TmpDir)) {
        Remove-Item -Path $TmpDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}
