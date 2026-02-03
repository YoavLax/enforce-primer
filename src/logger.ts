import chalk from 'chalk';
import ora, { Ora } from 'ora';
import { ProcessResult } from './types.js';

export class Logger {
  private spinner: Ora | null = null;

  startSpinner(text: string): void {
    this.spinner = ora(text).start();
  }

  stopSpinner(succeed = true, text?: string): void {
    if (this.spinner) {
      if (succeed) {
        this.spinner.succeed(text);
      } else {
        this.spinner.fail(text);
      }
      this.spinner = null;
    }
  }

  updateSpinner(text: string): void {
    if (this.spinner) {
      this.spinner.text = text;
    }
  }

  info(message: string): void {
    console.log(chalk.blue('ℹ'), message);
  }

  success(message: string): void {
    console.log(chalk.green('✓'), message);
  }

  warning(message: string): void {
    console.log(chalk.yellow('⚠'), message);
  }

  error(message: string): void {
    console.log(chalk.red('✗'), message);
  }

  progress(result: ProcessResult): void {
    const repoName = chalk.bold(result.repo.fullName);

    switch (result.status) {
      case 'skipped':
        console.log(chalk.gray('→'), `${repoName} - ${chalk.gray(result.message)}`);
        break;
      case 'processed':
        console.log(chalk.green('✓'), `${repoName} - ${chalk.green(result.message)}`);
        break;
      case 'failed':
        console.log(chalk.red('✗'), `${repoName} - ${chalk.red(result.message)}`);
        break;
    }
  }

  printSummary(results: ProcessResult[]): void {
    const total = results.length;
    const skipped = results.filter(r => r.status === 'skipped').length;
    const processed = results.filter(r => r.status === 'processed').length;
    const failed = results.filter(r => r.status === 'failed').length;

    console.log('\n' + chalk.bold('Summary:'));
    console.log(chalk.gray('─').repeat(50));
    console.log(`Total repositories:     ${chalk.bold(total)}`);
    console.log(`${chalk.gray('Skipped:')}              ${chalk.gray(skipped)} (already have instructions)`);
    console.log(`${chalk.green('Processed:')}            ${chalk.green(processed)} (PRs created)`);
    console.log(`${chalk.red('Failed:')}               ${chalk.red(failed)}`);

    if (failed > 0) {
      console.log('\n' + chalk.bold.red('Failed repositories:'));
      results
        .filter(r => r.status === 'failed')
        .forEach(r => {
          console.log(`  ${chalk.red('•')} ${r.repo.fullName}: ${r.message}`);
        });
    }

    if (processed > 0) {
      console.log('\n' + chalk.bold.green('Pull requests created:'));
      results
        .filter(r => r.status === 'processed' && r.prNumber)
        .forEach(r => {
          const prUrl = `https://github.com/${r.repo.fullName}/pull/${r.prNumber}`;
          console.log(`  ${chalk.green('•')} ${r.repo.fullName} - PR #${r.prNumber}`);
          console.log(`    ${chalk.gray(prUrl)}`);
        });
    }
  }
}
