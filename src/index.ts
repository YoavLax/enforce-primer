#!/usr/bin/env node

import { Command } from 'commander';
import * as path from 'path';
import * as os from 'os';
import chalk from 'chalk';
import { getGitHubToken, listOrgRepos, checkReposForInstructions } from './services/github.js';
import { processRepositories } from './processor.js';
import { Logger } from './logger.js';
import { EnforcePrimerOptions } from './types.js';

const program = new Command();
const logger = new Logger();

program
  .name('enforce-primer')
  .description('Enforce copilot-instructions.md across GitHub organization repositories')
  .version('1.0.0')
  .requiredOption('--org <name>', 'GitHub organization name')
  .option('--branch <name>', 'Branch name for PRs', 'primer')
  .option('--temp-dir <path>', 'Temporary directory for clones', path.join(os.tmpdir(), 'enforce-primer'))
  .option('--dry-run', 'Check repos without making changes', false)
  .option(
    '--primer-path <path>',
    'Path to Primer installation',
    path.join(process.cwd(), '..', 'primer')
  )
  .action(async (options) => {
    try {
      const enforcePrimerOptions: EnforcePrimerOptions = {
        org: options.org,
        branch: options.branch,
        tempDir: options.tempDir,
        concurrency: 1, // Always process sequentially
        dryRun: options.dryRun,
        primerPath: options.primerPath,
      };

      console.log(chalk.bold.blue('\n🔍 EnforcePrimer - Copilot Instructions Automation\n'));

      if (enforcePrimerOptions.dryRun) {
        logger.warning('Running in DRY RUN mode - no changes will be made\n');
      }

      // Get GitHub token
      logger.startSpinner('Authenticating with GitHub...');
      const token = await getGitHubToken();
      logger.stopSpinner(true, 'Authenticated with GitHub');

      // List repositories
      logger.startSpinner(`Fetching repositories from ${chalk.bold(options.org)}...`);
      const repos = await listOrgRepos(token, options.org);
      logger.stopSpinner(true, `Found ${chalk.bold(repos.length)} repositories`);

      if (repos.length === 0) {
        logger.warning('No repositories found in organization');
        return;
      }

      // Check for existing instructions
      logger.startSpinner('Checking repositories for copilot-instructions.md...');
      const reposWithStatus = await checkReposForInstructions(
        token,
        repos,
        (repo, hasInstructions) => {
          logger.updateSpinner(
            `Checking ${repo.fullName}... (${repos.filter(r => r.hasInstructions !== undefined).length}/${repos.length})`
          );
        }
      );
      logger.stopSpinner(true, 'Repository check completed');

      const reposWithoutInstructions = reposWithStatus.filter(r => !r.hasInstructions);
      const reposWithInstructions = reposWithStatus.filter(r => r.hasInstructions);

      console.log('');
      logger.info(
        `${chalk.bold(reposWithInstructions.length)} repositories already have instructions`
      );
      logger.info(
        `${chalk.bold(reposWithoutInstructions.length)} repositories need instructions\n`
      );

      if (reposWithoutInstructions.length === 0) {
        logger.success('All repositories have copilot-instructions.md!');
        return;
      }

      // Process repositories
      console.log(chalk.bold('Processing repositories:\n'));

      const results = await processRepositories(
        reposWithoutInstructions,
        token,
        enforcePrimerOptions,
        (result, completed, total) => {
          logger.progress(result);
        }
      );

      // Print summary
      logger.printSummary(results);

      // Exit with error code if any repos failed
      const failedCount = results.filter(r => r.status === 'failed').length;
      if (failedCount > 0) {
        process.exit(1);
      }
    } catch (error: any) {
      logger.error(`Fatal error: ${error.message}`);
      process.exit(1);
    }
  });

program.parse();
