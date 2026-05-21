#!/usr/bin/env bash
# ============================================================
# Product Agents — Environment Setup (macOS / Linux)
# ============================================================
#
# This script sets up the API keys needed to run the
# Product Manager and Designer agents in VS Code.
#
# Just run it — it will guide you through everything:
#
#   source scripts/setup-env.sh
#
# Options:
#   --check    Only show current status, don't change anything
#
# Variables are automatically saved to your shell profile
# (~/.zshrc or ~/.bashrc) so they persist across all sessions.
#
# ============================================================

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
ENV_FILE="$PROJECT_ROOT/.env"
MODE="${1:-setup}"

# ── Colors ───────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
DIM='\033[2m'
BGREEN='\033[1;32m'
DGREEN='\033[2;32m'
NC='\033[0m'

# ── Helpers ──────────────────────────────────────────────────

# Print one table row: name (40 chars), status (14 chars), colored status
_trow() {
  local name="$1" status_text="$2" color="$3"
  local pn ps
  pn="$(printf '%-40s' "$name")"
  ps="$(printf '%-14s' "$status_text")"
  echo -e "  ${CYAN}│${NC} ${pn} ${CYAN}│${NC} ${color}${ps}${NC} ${CYAN}│${NC}"
}

# Print a table row for an env var with SET/NOT SET/SKIPPED status
_check_var_row() {
  local var_name="$1" required="$2"
  local value=""
  eval "value=\"\${${var_name}:-}\""
  if [ -n "$value" ]; then
    local len=${#value}
    _trow "$var_name" "SET (${len}c)" "$GREEN"
  elif [ "$required" = "required" ]; then
    _trow "$var_name" "NOT SET" "$RED"
  else
    _trow "$var_name" "SKIPPED" "$DIM"
  fi
}

# Final matrix-style "Product Manager Agent is Ready" banner
print_matrix_ready_banner() {
  echo ""
  echo -e "${DGREEN}  ░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░${NC}"
  echo ""
  echo -e "${BGREEN}   ██████╗ ███╗   ███╗  █████╗ ${NC}"
  echo -e "${BGREEN}   ██╔══██╗████╗ ████║ ██╔══██╗${NC}"
  echo -e "${BGREEN}   ██████╔╝██╔████╔██║ ███████║${NC}"
  echo -e "${BGREEN}   ██╔═══╝ ██║╚██╔╝██║ ██╔══██║${NC}"
  echo -e "${BGREEN}   ██║     ██║ ╚═╝ ██║ ██║  ██║${NC}"
  echo -e "${BGREEN}   ╚═╝     ╚═╝     ╚═╝ ╚═╝  ╚═╝${NC}"
  echo ""
  echo -e "${BGREEN}  ╔════════════════════════════════════════╗${NC}"
  echo -e "${BGREEN}  ║  PRODUCT MANAGER AGENT IS READY        ║${NC}"
  echo -e "${BGREEN}  ╚════════════════════════════════════════╝${NC}"
  echo ""
  echo -e "${DGREEN}  ░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░░▒▓▒░${NC}"
  echo ""
}

print_header() {
  echo ""
  echo -e "${CYAN}═══════════════════════════════════════════════════════${NC}"
  echo -e "${CYAN}  🚀 Product Agents — Environment Setup${NC}"
  echo -e "${CYAN}═══════════════════════════════════════════════════════${NC}"
  echo ""
  echo -e "  This script will help you set up the API keys needed"
  echo -e "  to connect to Jira, Confluence, and web research tools."
  echo ""
}

print_status() {
  local var_name="$1"
  local required="$2"
  local value=""
  eval "value=\"\${${var_name}:-}\""

  if [ -n "$value" ]; then
    local len=${#value}
    echo -e "  ${GREEN}✅${NC} ${var_name}: SET (${len} chars)"
  elif [ "$required" = "required" ]; then
    echo -e "  ${RED}❌${NC} ${var_name}: NOT SET ${RED}(required)${NC}"
  else
    echo -e "  ${YELLOW}⚠️${NC}  ${var_name}: NOT SET (optional)"
  fi
}

prompt_for_value() {
  local var_name="$1"
  local description="$2"
  local help_url="$3"
  local required="$4"
  local current=""
  eval "current=\"\${${var_name}:-}\""

  echo ""
  echo -e "${BOLD}── ${var_name} ──${NC}"
  echo ""
  echo -e "  ${description}"
  echo ""

  if [ -n "$help_url" ]; then
    echo -e "  ${CYAN}How to get it:${NC}"
    echo -e "  ${DIM}${help_url}${NC}"
    echo ""
  fi

  if [ -n "$current" ]; then
    local masked="${current:0:4}...${current: -4}"
    echo -e "  ${GREEN}Current value:${NC} ${masked}"
    echo ""
    read -r -p "  Keep current value? (Y/n): " keep
    if [[ -z "$keep" || "$keep" =~ ^[Yy] ]]; then
      echo -e "  ${GREEN}✅ Keeping existing value.${NC}"
      return 0
    fi
  fi

  if [ "$required" = "required" ]; then
    # Use context-aware prompt label
    local prompt_label="value"
    case "$var_name" in
      *EMAIL*)  prompt_label="email address" ;;
      *TOKEN*)  prompt_label="token" ;;
      *KEY*)    prompt_label="key" ;;
    esac
    while true; do
      read -r -p "  Enter your ${prompt_label} here: " new_value
      if [ -n "$new_value" ]; then
        export "$var_name=$new_value"
        echo -e "  ${GREEN}✅ Set!${NC}"
        return 0
      fi
      echo -e "  ${RED}This value is required. Please enter it or press Ctrl+C to cancel.${NC}"
    done
  else
    read -r -p "  Paste your value here (or press Enter to skip): " new_value
    if [ -n "$new_value" ]; then
      export "$var_name=$new_value"
      echo -e "  ${GREEN}✅ Set!${NC}"
    else
      echo -e "  ${YELLOW}⏩ Skipped (optional).${NC}"
    fi
  fi
}

# ── Interactive Setup ────────────────────────────────────────

run_setup() {
  echo -e "${BOLD}Let's set up your API keys one by one.${NC}"
  echo -e "${DIM}You can skip optional ones by pressing Enter.${NC}"

  # ── 1. ATLASSIAN_EMAIL (required) ──
  prompt_for_value \
    "ATLASSIAN_EMAIL" \
    "Your Atlassian account email address.\n  It is ${RED}required${NC} — used to authenticate with Jira and Confluence." \
    "This is the email you use to log in to https://htmedia.atlassian.net" \
    "required"

  # ── 2. ATLASSIAN_API_TOKEN (required) ──
  prompt_for_value \
    "ATLASSIAN_API_TOKEN" \
    "This token lets the agents connect to Jira and Confluence.\n  It is ${RED}required${NC} — without it, nothing works." \
    "1. Go to: https://id.atlassian.com/manage-profile/security/api-tokens\n  2. Click 'Create API token'\n  3. Give it a name (e.g. 'Product Agents')\n  4. Copy the token and paste it below" \
    "required"

  # ── 3. FIGMA_API_TOKEN (optional) ──
  prompt_for_value \
    "FIGMA_API_TOKEN" \
    "This token lets the Designer agent connect to Figma.\n  ${DIM}Required only if using the designer agent — skip otherwise.${NC}" \
    "1. Open Figma → click your name (top-left) → Settings → Security\n  2. Under 'Personal access tokens', click 'Generate new token'\n  3. Grant 'File content' scope, copy and paste it below" \
    "optional"

  # ── 4. PERPLEXITY_API_KEY (optional) ──
  prompt_for_value \
    "PERPLEXITY_API_KEY" \
    "Perplexity is used for AI-powered web research when\n  building PRDs (competitive analysis, market research).\n  ${DIM}This is optional — if not set, built-in web search is used.${NC}" \
    "1. Go to: https://docs.perplexity.ai/\n  2. Sign up and create an API key\n  3. Copy and paste it below" \
    "optional"

  # ── 5. OPENAI_API_KEY (optional) ──
  prompt_for_value \
    "OPENAI_API_KEY" \
    "OpenAI/ChatGPT is an alternative web research engine.\n  Used only if Perplexity is not configured.\n  ${DIM}This is optional — you can skip it.${NC}" \
    "1. Go to: https://platform.openai.com/api-keys\n  2. Click 'Create new secret key'\n  3. Copy and paste it below" \
    "optional"

  # ── Save to .env ──
  save_env_file
}

# ── Save .env File ───────────────────────────────────────────

save_env_file() {
  echo ""
  echo -e "${BOLD}── Saving to .env file ──${NC}"
  echo ""

  cat > "$ENV_FILE" << ENVEOF
# ============================================================
# Product Agents — Environment Variables
# Generated by setup-env.sh on $(date '+%Y-%m-%d %H:%M:%S')
# ============================================================
# DO NOT commit this file to git (it's in .gitignore)
# To regenerate: source scripts/setup-env.sh
# ============================================================

# Atlassian Account Email (Jira & Confluence)
ATLASSIAN_EMAIL=${ATLASSIAN_EMAIL:-}

# Atlassian API Token (Jira & Confluence)
ATLASSIAN_API_TOKEN=${ATLASSIAN_API_TOKEN:-}

# Figma API Token (Designer agent — optional)
FIGMA_API_TOKEN=${FIGMA_API_TOKEN:-}

# Perplexity API Key (web research — optional)
PERPLEXITY_API_KEY=${PERPLEXITY_API_KEY:-}

# OpenAI API Key (web research fallback — optional)
OPENAI_API_KEY=${OPENAI_API_KEY:-}
ENVEOF

  echo -e "  ${GREEN}✅ Saved to: ${ENV_FILE}${NC}"
  echo -e "  ${DIM}(This file is in .gitignore — your keys stay private)${NC}"
}

# ── Load .env file (non-interactive) ─────────────────────────

load_env() {
  if [ ! -f "$ENV_FILE" ]; then
    return 1
  fi

  while IFS= read -r line || [ -n "$line" ]; do
    [[ -z "$line" || "$line" =~ ^[[:space:]]*# ]] && continue
    if [[ "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]]; then
      local key="${BASH_REMATCH[1]}"
      local val="${BASH_REMATCH[2]}"
      val="${val%\"}" ; val="${val#\"}"
      val="${val%\'}" ; val="${val#\'}"
      if [ -n "$val" ]; then
        export "$key=$val"
      fi
    fi
  done < "$ENV_FILE"
}

# ── Persist to shell profile ─────────────────────────────────

persist_env() {
  local shell_profile=""

  if [ -f "$HOME/.zshrc" ]; then
    shell_profile="$HOME/.zshrc"
  elif [ -f "$HOME/.bashrc" ]; then
    shell_profile="$HOME/.bashrc"
  elif [ -f "$HOME/.bash_profile" ]; then
    shell_profile="$HOME/.bash_profile"
  else
    shell_profile="$HOME/.zshrc"
  fi

  echo -e "${BOLD}── Saving to shell profile ──${NC}"
  echo ""
  echo -e "  Saving to: ${CYAN}${shell_profile}${NC}"
  echo -e "  ${DIM}Your keys will be available in every new terminal session.${NC}"
  echo ""

  local vars=("ATLASSIAN_EMAIL" "ATLASSIAN_API_TOKEN" "FIGMA_API_TOKEN" "PERPLEXITY_API_KEY" "OPENAI_API_KEY")
  local count=0

  for var in "${vars[@]}"; do
    local value=""
    eval "value=\"\${${var}:-}\""
    if [ -n "$value" ]; then
      if grep -q "^export ${var}=" "$shell_profile" 2>/dev/null; then
        sed -i.bak "/^export ${var}=/d" "$shell_profile"
        rm -f "${shell_profile}.bak"
      fi
      echo "export ${var}=\"${value}\"" >> "$shell_profile"
      ((count++))
    fi
  done

  echo -e "  ${GREEN}✅ ${count} variable(s) saved permanently.${NC}"
  echo ""
  echo -e "  ${CYAN}Next step:${NC} Close and reopen your terminal, or run:"
  echo -e "    source ${shell_profile}"
  echo ""
}

# ── Runtime Helpers ───────────────────────────────────────────

_get_shell_profile() {
  if [ -f "$HOME/.zshrc" ]; then
    echo "$HOME/.zshrc"
  elif [ -f "$HOME/.bashrc" ]; then
    echo "$HOME/.bashrc"
  elif [ -f "$HOME/.bash_profile" ]; then
    echo "$HOME/.bash_profile"
  else
    echo "$HOME/.zshrc"
  fi
}

# Add a directory to PATH in both the current session and the shell profile
_add_path_to_profile() {
  local dir="$1"
  local profile
  profile="$(_get_shell_profile)"

  # Current session
  export PATH="${dir}:${PATH}"

  # Shell profile (persist)
  if ! grep -qF "export PATH=\"${dir}" "$profile" 2>/dev/null && \
     ! grep -qF "export PATH=${dir}"   "$profile" 2>/dev/null; then
    echo ""                                              >> "$profile"
    echo "# Node.js — added by setup-env.sh"            >> "$profile"
    echo "export PATH=\"${dir}:\$PATH\""                >> "$profile"
    echo -e "  ${GREEN}✅${NC} PATH updated in ${profile}: added ${dir}"
  else
    echo -e "  ${DIM}ℹ️  PATH already contains ${dir} in ${profile}${NC}"
  fi
}

# Add nvm initialisation lines to shell profile (idempotent)
_add_nvm_to_profile() {
  local profile
  profile="$(_get_shell_profile)"

  if ! grep -q 'NVM_DIR' "$profile" 2>/dev/null; then
    cat >> "$profile" << 'NVMINIT'

# nvm (Node Version Manager) — added by setup-env.sh
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
[ -s "$NVM_DIR/bash_completion" ] && \. "$NVM_DIR/bash_completion"
NVMINIT
    echo -e "  ${GREEN}✅${NC} nvm init added to ${profile}"
    echo -e "  ${DIM}Run: source ${profile}  — or open a new terminal to activate${NC}"
  else
    echo -e "  ${DIM}ℹ️  nvm init already present in ${profile}${NC}"
  fi
}

# ── Runtime Check & Install ───────────────────────────────────

ensure_runtime() {
  echo ""
  echo -e "${BOLD}── Runtime Check ──${NC}"
  echo ""

  # ── Detect OS and CPU architecture ───────────────────────────
  local OS_NAME ARCH ARCH_LABEL
  OS_NAME="$(uname -s 2>/dev/null)"    # Darwin | Linux
  ARCH="$(uname -m 2>/dev/null)"       # arm64 | x86_64 | aarch64
  case "$ARCH" in
    arm64|aarch64) ARCH_LABEL="Apple Silicon (arm64)" ;;
    x86_64)        ARCH_LABEL="Intel x86_64" ;;
    *)             ARCH_LABEL="$ARCH" ;;
  esac
  echo -e "  ${DIM}Platform: ${OS_NAME} / ${ARCH_LABEL}${NC}"
  echo ""

  # ── Bug fix #1: source nvm BEFORE the pre-check so that      ──
  # ── nvm-managed node binaries are visible to command -v node ──
  # ── nvm is a shell function, NOT a binary, so we can only    ──
  # ── detect it by checking for its init script on disk.       ──
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  # shellcheck disable=SC1090,SC1091
  [ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh" 2>/dev/null || true

  # On Apple Silicon Homebrew the binaries land in /opt/homebrew/bin;
  # on Intel Macs they land in /usr/local/bin.  Both should already be
  # in PATH if Homebrew is set up, but add them proactively in case
  # this shell was opened before Homebrew's eval block ran.
  if [ "$OS_NAME" = "Darwin" ]; then
    for _hb_bin in /opt/homebrew/bin /usr/local/bin; do
      [[ ":$PATH:" != *":${_hb_bin}:"* ]] && export PATH="${_hb_bin}:$PATH"
    done
  fi

  # ── Quick pre-check: are all requirements already met? ───────
  local node_ok=false npm_ok=false npx_ok=false
  local NODE_VER="" NODE_MAJOR="" NPM_VER="" NPM_MAJOR="" NPX_VER=""

  if command -v node &>/dev/null; then
    NODE_VER="$(node --version 2>/dev/null | sed 's/v//')"
    NODE_MAJOR="$(echo "$NODE_VER" | cut -d. -f1)"
    [ "${NODE_MAJOR:-0}" -ge 18 ] 2>/dev/null && node_ok=true
  fi
  if command -v npm &>/dev/null; then
    NPM_VER="$(npm --version 2>/dev/null)"
    NPM_MAJOR="$(echo "$NPM_VER" | cut -d. -f1)"
    [ "${NPM_MAJOR:-0}" -ge 9 ] 2>/dev/null && npm_ok=true
  fi
  # npx is bundled with npm ≥ 5.2 — just confirm the binary exists
  command -v npx &>/dev/null && NPX_VER="$(npx --version 2>/dev/null)" && npx_ok=true

  if [ "$node_ok" = true ] && [ "$npm_ok" = true ] && [ "$npx_ok" = true ]; then
    echo -e "  ${GREEN}✅${NC} Node.js v${NODE_VER} (≥ 18 required)"
    echo -e "  ${GREEN}✅${NC} npm v${NPM_VER} (≥ 9 required)"
    echo -e "  ${GREEN}✅${NC} npx v${NPX_VER}"
    echo ""
    read -r -p "  Runtime requirements already met. Skip to API key setup? (Y/n): " skip_rt
    if [[ -z "$skip_rt" || "$skip_rt" =~ ^[Yy] ]]; then
      echo -e "  ${GREEN}✅ Skipping — runtime already configured.${NC}"
      echo ""
      return 0
    fi
    echo ""
  fi

  # ── Node.js install / upgrade ─────────────────────────────────
  if [ "$node_ok" = false ]; then
    if [ -n "$NODE_VER" ]; then
      echo -e "  ${YELLOW}⚠️${NC}  Node.js v${NODE_VER} is too old (≥ 18 required) — upgrading..."
    else
      echo -e "  ${YELLOW}⚠️${NC}  Node.js not found — installing..."
    fi

    # ── Bug fix #2: detect nvm by its init script, not by       ──
    # ── command -v (nvm is a shell function, never in PATH).    ──
    if [ -s "$NVM_DIR/nvm.sh" ]; then
      echo -e "  ${CYAN}Using nvm → installing Node.js 20 LTS...${NC}"
      nvm install 20 && nvm use 20 && nvm alias default 20
      _add_nvm_to_profile

    elif [ "$OS_NAME" = "Darwin" ] && command -v brew &>/dev/null; then
      # ── Homebrew (macOS — Intel & Apple Silicon) ──────────────
      local brew_prefix
      brew_prefix="$(brew --prefix 2>/dev/null)"
      echo -e "  ${CYAN}Using Homebrew (${ARCH_LABEL}) → installing Node.js 20 LTS...${NC}"
      brew install node@20
      # Bug fix #3: node@20 is keg-only in Homebrew; --force is
      # required on Homebrew ≥ 3.x to create the symlink in bin/.
      brew link --overwrite --force node@20 2>/dev/null || true

      # After brew link the binary should be in ${brew_prefix}/bin.
      # Also probe the opt path in case linking was declined.
      for candidate in \
          "${brew_prefix}/bin" \
          "${brew_prefix}/opt/node@20/bin" \
          "/opt/homebrew/bin" \
          "/opt/homebrew/opt/node@20/bin" \
          "/usr/local/bin" \
          "/usr/local/opt/node@20/bin"; do
        if [ -d "$candidate" ] && [ -x "${candidate}/node" ]; then
          _add_path_to_profile "$candidate"
          break
        fi
      done

    elif command -v apt-get &>/dev/null; then
      # ── apt (Debian / Ubuntu) ─────────────────────────────────
      echo -e "  ${CYAN}Using apt → installing Node.js 20 LTS...${NC}"
      curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
      sudo apt-get install -y nodejs

    elif command -v dnf &>/dev/null; then
      # ── dnf (Fedora / RHEL / CentOS) ─────────────────────────
      echo -e "  ${CYAN}Using dnf → installing Node.js 20 LTS...${NC}"
      sudo dnf module enable nodejs:20 -y && sudo dnf install -y nodejs

    else
      # ── Fallback: install nvm from scratch ────────────────────
      echo -e "  ${CYAN}No package manager detected — installing nvm...${NC}"
      curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
      export NVM_DIR="$HOME/.nvm"
      # shellcheck disable=SC1090,SC1091
      [ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh"
      _add_nvm_to_profile
      nvm install 20 && nvm use 20 && nvm alias default 20
    fi

    # Re-verify after install
    if command -v node &>/dev/null; then
      NODE_VER="$(node --version 2>/dev/null | sed 's/v//')"
      NODE_MAJOR="$(echo "$NODE_VER" | cut -d. -f1)"
      if [ "${NODE_MAJOR:-0}" -ge 18 ] 2>/dev/null; then
        echo -e "  ${GREEN}✅${NC} Node.js v${NODE_VER} installed successfully"
        node_ok=true
      else
        echo -e "  ${RED}❌${NC} Node.js installed but still < 18 — install v18+ manually: https://nodejs.org"
        return 1
      fi
    else
      echo -e "  ${RED}❌${NC} Node.js installation failed."
      echo -e "     ${DIM}Install manually: https://nodejs.org  then re-run: source scripts/setup-env.sh${NC}"
      return 1
    fi
  else
    echo -e "  ${GREEN}✅${NC} Node.js v${NODE_VER} (≥ 18 required)"
  fi

  # ── npm check / upgrade ───────────────────────────────────────
  if command -v npm &>/dev/null; then
    NPM_VER="$(npm --version 2>/dev/null)"
    NPM_MAJOR="$(echo "$NPM_VER" | cut -d. -f1)"
    if [ "${NPM_MAJOR:-0}" -ge 9 ] 2>/dev/null; then
      echo -e "  ${GREEN}✅${NC} npm v${NPM_VER} (≥ 9 required)"
    else
      echo -e "  ${YELLOW}⚠️${NC}  npm v${NPM_VER} is too old (≥ 9 required) — upgrading..."
      npm install -g npm@latest --quiet 2>&1 | tail -2
      NPM_VER="$(npm --version 2>/dev/null)"
      echo -e "  ${GREEN}✅${NC} npm upgraded to v${NPM_VER}"
    fi
  else
    echo -e "  ${RED}❌${NC} npm not found — it should be bundled with Node.js."
    echo -e "     ${DIM}Re-run: source scripts/setup-env.sh${NC}"
    return 1
  fi

  # ── Bug fix #4: npx check (bundled with npm ≥ 5.2 / Node ≥ 8) ─
  if command -v npx &>/dev/null; then
    NPX_VER="$(npx --version 2>/dev/null)"
    echo -e "  ${GREEN}✅${NC} npx v${NPX_VER}"
  else
    echo -e "  ${YELLOW}⚠️${NC}  npx not found — reinstalling npm to restore it..."
    npm install -g npm@latest --quiet 2>&1 | tail -2
    if command -v npx &>/dev/null; then
      NPX_VER="$(npx --version 2>/dev/null)"
      echo -e "  ${GREEN}✅${NC} npx v${NPX_VER} restored"
    else
      echo -e "  ${RED}❌${NC} npx still missing — check your Node.js installation."
    fi
  fi

  echo ""
}

verify() {
  local sep1 sep2
  sep1="$(printf '─%.0s' {1..42})"
  sep2="$(printf '─%.0s' {1..16})"

  # Ensure nvm node is visible (same early-source fix as ensure_runtime)
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  # shellcheck disable=SC1090,SC1091
  [ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh" 2>/dev/null || true
  if [ "$(uname -s 2>/dev/null)" = "Darwin" ]; then
    for _hb_bin in /opt/homebrew/bin /usr/local/bin; do
      [[ ":$PATH:" != *":${_hb_bin}:"* ]] && export PATH="${_hb_bin}:$PATH"
    done
  fi

  # Detect platform
  local OS_NAME ARCH ARCH_LABEL
  OS_NAME="$(uname -s 2>/dev/null)"
  ARCH="$(uname -m 2>/dev/null)"
  case "$ARCH" in
    arm64|aarch64) ARCH_LABEL="Apple Silicon (arm64)" ;;
    x86_64)        ARCH_LABEL="Intel x86_64" ;;
    *)             ARCH_LABEL="$ARCH" ;;
  esac

  echo ""
  echo -e "${BOLD}── Setup Summary ── ${DIM}${OS_NAME} / ${ARCH_LABEL}${NC}"
  echo ""
  echo -e "  ${CYAN}┌${sep1}┬${sep2}┐${NC}"
  _trow "Step" "Status" "${BOLD}"
  echo -e "  ${CYAN}├${sep1}┼${sep2}┤${NC}"

  # Node.js
  if command -v node &>/dev/null; then
    local NODE_VER NODE_MAJOR
    NODE_VER="$(node --version 2>/dev/null | sed 's/v//')"
    NODE_MAJOR="$(echo "$NODE_VER" | cut -d. -f1)"
    if [ "${NODE_MAJOR:-0}" -ge 18 ] 2>/dev/null; then
      _trow "Node.js v${NODE_VER} (>= 18 required)" "OK" "$GREEN"
    else
      _trow "Node.js v${NODE_VER} (needs >= 18)" "VERSION OLD" "$RED"
    fi
  else
    _trow "Node.js (>= 18 required)" "NOT FOUND" "$RED"
  fi

  # npm
  if command -v npm &>/dev/null; then
    local NPM_VER NPM_MAJOR
    NPM_VER="$(npm --version 2>/dev/null)"
    NPM_MAJOR="$(echo "$NPM_VER" | cut -d. -f1)"
    if [ "${NPM_MAJOR:-0}" -ge 9 ] 2>/dev/null; then
      _trow "npm v${NPM_VER} (>= 9 required)" "OK" "$GREEN"
    else
      _trow "npm v${NPM_VER} (needs >= 9)" "VERSION OLD" "$RED"
    fi
  else
    _trow "npm (>= 9 required)" "NOT FOUND" "$RED"
  fi

  # npx
  if command -v npx &>/dev/null; then
    local NPX_VER
    NPX_VER="$(npx --version 2>/dev/null)"
    _trow "npx v${NPX_VER}" "OK" "$GREEN"
  else
    _trow "npx (bundled with npm)" "NOT FOUND" "$RED"
  fi

  # Credentials
  _check_var_row "ATLASSIAN_EMAIL" "required"
  _check_var_row "ATLASSIAN_API_TOKEN" "required"
  _check_var_row "FIGMA_API_TOKEN" "optional"
  _check_var_row "PERPLEXITY_API_KEY" "optional"
  _check_var_row "OPENAI_API_KEY" "optional"

  # Web research engine
  if [ -n "${PERPLEXITY_API_KEY:-}" ]; then
    _trow "Web Research Engine" "Perplexity AI" "$GREEN"
  elif [ -n "${OPENAI_API_KEY:-}" ]; then
    _trow "Web Research Engine" "OpenAI/ChatGPT" "$YELLOW"
  else
    _trow "Web Research Engine" "Built-in" "$YELLOW"
  fi

  # GitHub Copilot CLI
  if command -v copilot &>/dev/null; then
    local copilot_ver
    copilot_ver="$(copilot --version 2>/dev/null || echo 'unknown')"
    _trow "GitHub Copilot CLI (${copilot_ver})" "OK" "$GREEN"
  else
    _trow "GitHub Copilot CLI" "NOT FOUND" "$RED"
  fi

  echo -e "  ${CYAN}└${sep1}┴${sep2}┘${NC}"
  echo ""

  if [ -z "${ATLASSIAN_EMAIL:-}" ] || [ -z "${ATLASSIAN_API_TOKEN:-}" ]; then
    echo -e "  ${RED}⚠️  Required credentials missing:${NC}"
    [ -z "${ATLASSIAN_EMAIL:-}" ]     && echo -e "     ${RED}ATLASSIAN_EMAIL is not set${NC}"
    [ -z "${ATLASSIAN_API_TOKEN:-}" ] && echo -e "     ${RED}ATLASSIAN_API_TOKEN is not set${NC}"
    echo ""
    echo -e "  To set up, run: ${CYAN}source scripts/setup-env.sh${NC}"
    echo ""
    return 1
  fi

  print_matrix_ready_banner
  return 0
}

# ── GitHub Copilot CLI Setup ──────────────────────────────────

setup_copilot_cli() {
  echo ""
  echo -e "${BOLD}── GitHub Copilot CLI ──${NC}"
  echo ""
  echo -e "  The Copilot CLI lets you use GitHub Copilot from the terminal."
  echo -e "  ${DIM}Requires an active GitHub Copilot subscription.${NC}"
  echo ""

  if command -v copilot &>/dev/null; then
    local copilot_ver
    copilot_ver="$(copilot --version 2>/dev/null || echo 'unknown')"
    echo -e "  ${GREEN}✅ Already installed (${copilot_ver})${NC}"
    echo ""
    read -r -p "  Update to latest version? (y/N): " update
    if [[ "$update" =~ ^[Yy] ]]; then
      echo -e "  ${CYAN}Updating...${NC}"
      if command -v brew &>/dev/null; then
        brew upgrade copilot-cli 2>&1 | tail -2
      elif command -v npm &>/dev/null; then
        npm install -g @github/copilot 2>&1 | tail -2
      else
        curl -fsSL https://gh.io/copilot-install | bash
      fi
      echo -e "  ${GREEN}✅ Updated!${NC}"
    else
      echo -e "  ${GREEN}✅ Keeping current version.${NC}"
    fi
    echo ""
    return 0
  fi

  echo -e "  ${YELLOW}Not installed yet.${NC}"
  echo ""
  echo -e "  ${CYAN}Choose an install method:${NC}"
  echo ""
  echo -e "    ${BOLD}1)${NC} Install script (recommended — no dependencies)"
  echo -e "       ${DIM}curl -fsSL https://gh.io/copilot-install | bash${NC}"
  echo ""
  if command -v brew &>/dev/null; then
    echo -e "    ${BOLD}2)${NC} Homebrew"
    echo -e "       ${DIM}brew install copilot-cli${NC}"
    echo ""
  fi
  if command -v npm &>/dev/null; then
    echo -e "    ${BOLD}3)${NC} npm (requires Node.js 22+)"
    echo -e "       ${DIM}npm install -g @github/copilot${NC}"
    echo ""
  fi
  echo -e "    ${BOLD}s)${NC} Skip — install later"
  echo ""

  read -r -p "  Enter choice [1/2/3/s]: " choice
  case "$choice" in
    1)
      echo -e "  ${CYAN}Running install script...${NC}"
      curl -fsSL https://gh.io/copilot-install | bash
      ;;
    2)
      if command -v brew &>/dev/null; then
        echo -e "  ${CYAN}Installing via Homebrew...${NC}"
        brew install copilot-cli
      else
        echo -e "  ${RED}Homebrew not found. Choose another method.${NC}"
        return 1
      fi
      ;;
    3)
      if command -v npm &>/dev/null; then
        echo -e "  ${CYAN}Installing via npm...${NC}"
        npm install -g @github/copilot
      else
        echo -e "  ${RED}npm not found. Choose another method.${NC}"
        return 1
      fi
      ;;
    s|S|"")
      echo -e "  ${YELLOW}⏩ Skipped.${NC}"
      echo -e "  ${DIM}Install later: curl -fsSL https://gh.io/copilot-install | bash${NC}"
      echo ""
      return 0
      ;;
    *)
      echo -e "  ${YELLOW}⏩ Invalid choice — skipped.${NC}"
      echo ""
      return 0
      ;;
  esac

  if command -v copilot &>/dev/null; then
    echo ""
    echo -e "  ${GREEN}✅ Installed!${NC}"
    echo ""
    echo -e "  ${CYAN}Next step:${NC} Run ${BOLD}copilot${NC} and type ${BOLD}/login${NC} to authenticate"
    echo -e "  ${DIM}with your GitHub account.${NC}"
  else
    echo ""
    echo -e "  ${RED}❌ Installation may have failed. Try manually:${NC}"
    echo -e "     curl -fsSL https://gh.io/copilot-install | bash"
  fi
  echo ""
}

# ── Main ─────────────────────────────────────────────────────

print_header

# Load existing .env if present (so prompts can show current values)
load_env 2>/dev/null || true

case "$MODE" in
  --check)
    verify
    ;;
  *)
    ensure_runtime && run_setup && verify && persist_env && setup_copilot_cli
    ;;
esac
