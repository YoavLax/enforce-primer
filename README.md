# EnforcePrimer

Automate [Primer](https://github.com/pierceboggan/primer) across all repositories in your GitHub organization.

## Overview

EnforcePrimer automatically runs Primer on every repository in your GitHub organization that doesn't have `.github/copilot-instructions.md`, creating pull requests with AI-generated instructions to help GitHub Copilot better understand each project.

**What it does:**
1. Scans all repositories in your organization
2. Identifies repositories missing Copilot instructions
3. For each repository:
   - Clones it locally
   - Runs Primer to analyze the codebase and generate instructions
   - Creates a branch with the new instructions file
   - Pushes the branch and creates a Pull Request
   - Cleans up local files

No manual work required—just review and merge the PRs!

## Prerequisites

1. **Node.js 18+**
2. **[Primer tool](https://github.com/pierceboggan/primer)** - Clone it to `../primer` relative to this project, or specify custom path with `--primer-path`
3. **GitHub CLI** authenticated: `gh auth login`
4. **GitHub Copilot CLI** authenticated (required by Primer)

## Setup

```bash
# Clone this repository
git clone https://github.com/YoavLax/enforce-primer.git
cd enforce-primer

# Clone Primer in the parent directory (recommended)
cd ..
git clone https://github.com/pierceboggan/primer.git
cd primer
npm install
cd ../enforce-primer

# Install dependencies
npm install
```

## Installation

```bash
npm install
```

## Usage

```bash
# Process all repos in an organization
npm start -- --org my-organization
OS temp directory
# Specify custom branch name (default: "primer")
npm start -- --org my-organization --branch add-copilot-instructions

# Dry run (check only, no changes)
npm start -- --org my-organization --dry-run

# Custom temp directory (default: c:/tmp)
npm start -- --org my-organization --temp-dir /path/to/temp

# Custom Primer path (default: ../primer)
npm start -- --org my-organization --primer-path /custom/path/to/primer
```

## Options

| Option | Description | Default |
|--------|-------------|---------|
| `--org <name>` | GitHub organization name (required) | - |
| `--branch <name>` | Branch name for PRs | `primer` |
| `--temp-dir <path>` | Temporary directory for clones | OS temp dir |
| `--dry-run` | Check repos without making changes | `false` |
| `--primer-path <path>` | Path to Primer installation | `../primer` |

## How It Works

1. **List Repositories**: Fetches all repositories in the specified organization
2. **Check Instructions**: Verifies if `.github/copilot-instructions.md` exists
3. **Process Missing**: For each repository without instructions:
   - Clones to temp directory
   - Runs Primer to generate instructions
   - Creates and pushes a new branch
   - Creates a Pull Request
   - Deletes local clone
4. **Report**: Displays summary of processed, skipped, and failed repos

## Output

The tool provides real-time progress and a final summary:

```
✓ Skipped: repo-with-instructions (already has instructions)
✓ Processed: repo-without-instructions (PR #123 created)
✗ Failed: problematic-repo (error message)

Summary:
- Total: 50 repositories
- Skipped: 35 (already have instructions)
- Processed: 12 (PRs created)
- Failed: 3
```

## License

MIT
