#!/usr/bin/env node
/**
 * SocratiCode OpenCode installer
 *
 * Copies SocratiCode workflow commands into your OpenCode configuration directory
 * so they are available as slash commands (/explore, /manage).
 *
 * Usage:
 *   npx socraticode-opencode          # Install to .opencode/ in current directory (local)
 *   npx socraticode-opencode --global  # Install to ~/.config/opencode/ (all projects)
 *   npx socraticode-opencode --local   # Install to .opencode/ in current directory (explicit)
 */

import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const isGlobal = args.includes("--global");

// Resolve target directory
const targetDir = isGlobal
  ? join(homedir(), ".config", "opencode")
  : resolve(process.cwd(), ".opencode");

const commandsDir = join(targetDir, "commands");

// Source files shipped with socraticode
const packageRoot = resolve(__dirname, "..");
const sourceCommandsDir = join(packageRoot, "opencode", "commands");

const commands = ["explore.md", "manage.md"];

async function install() {
  console.log(
    `\nInstalling SocratiCode commands for OpenCode (${isGlobal ? "global" : "local"})...\n`
  );

  // Create target commands directory
  await mkdir(commandsDir, { recursive: true });

  // Copy command files
  for (const file of commands) {
    const src = join(sourceCommandsDir, file);
    const dest = join(commandsDir, `socraticode-${file}`);
    await copyFile(src, dest);
    const name = file.replace(".md", "");
    console.log(`  ✓ /socraticode-${name}  →  ${dest}`);
  }

  // Show MCP config snippet
  const mcpSnippet = JSON.stringify(
    {
      mcp: {
        socraticode: {
          type: "local",
          command: ["npx", "-y", "socraticode"],
        },
      },
    },
    null,
    2
  );

  // Check if opencode.json already has socraticode MCP configured
  const configPath = join(targetDir, "opencode.json");
  let alreadyConfigured = false;
  if (existsSync(configPath)) {
    try {
      const existing = JSON.parse(await readFile(configPath, "utf8"));
      alreadyConfigured = !!existing?.mcp?.socraticode;
    } catch {
      // ignore parse errors
    }
  }

  console.log("\n");

  if (alreadyConfigured) {
    console.log("  ✓ MCP server already configured in opencode.json");
  } else {
    // Auto-update opencode.json with the MCP config
    let config = {};
    if (existsSync(configPath)) {
      try {
        config = JSON.parse(await readFile(configPath, "utf8"));
      } catch {
        // start fresh if unparseable
      }
    }

    config.mcp = config.mcp ?? {};
    config.mcp.socraticode = {
      type: "local",
      command: ["npx", "-y", "socraticode"],
    };

    await writeFile(configPath, JSON.stringify(config, null, 2) + "\n", "utf8");
    console.log(`  ✓ Added socraticode MCP server to ${configPath}`);
  }

  console.log(`
Done! SocratiCode is ready for OpenCode.

Commands installed:
  /socraticode-explore  — explore and search the codebase
  /socraticode-manage   — index, watch, and manage the codebase index

Next steps:
  1. Open OpenCode in your project directory
  2. Run /socraticode-manage to index your codebase (requires Docker)
  3. Use /socraticode-explore to search and navigate the codebase

Need help? https://github.com/giancarloerra/socraticode
`);
}

install().catch((err) => {
  console.error("\nInstallation failed:", err.message);
  process.exit(1);
});
