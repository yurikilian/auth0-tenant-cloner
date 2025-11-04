import chalk from 'chalk';

export class Logger {
  private verbose: boolean;

  constructor(verbose: boolean = false) {
    this.verbose = verbose;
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

  debug(message: string): void {
    if (this.verbose) {
      console.log(chalk.gray('→'), message);
    }
  }

  section(title: string): void {
    console.log('\n' + chalk.bold.cyan(title));
    console.log(chalk.cyan('─'.repeat(title.length)));
  }

  result(entity: string, created: number, failed: number, skipped: number): void {
    const parts: string[] = [];

    if (created > 0) {
      parts.push(chalk.green(`${created} created`));
    }
    if (failed > 0) {
      parts.push(chalk.red(`${failed} failed`));
    }
    if (skipped > 0) {
      parts.push(chalk.yellow(`${skipped} skipped`));
    }

    console.log(`  ${entity}: ${parts.join(', ') || chalk.gray('none')}`);
  }
}

export const logger = new Logger();
