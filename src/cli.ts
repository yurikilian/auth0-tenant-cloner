#!/usr/bin/env node

import { Command } from 'commander';
import { loadConfig, validateConfig } from './config.js';
import { Auth0Client } from './auth0/client.js';
import { MigrationOrchestrator } from './migrator/orchestrator.js';
import { logger } from './utils/logger.js';
import chalk from 'chalk';

const program = new Command();

program
  .name('auth0-clone')
  .description('CLI tool to migrate Auth0 tenant entities')
  .version('1.0.0');

program
  .command('clone')
  .description('Clone all entities from source tenant to target tenant')
  .option('--dry-run', 'Preview changes without applying them')
  .option('-v, --verbose', 'Enable verbose logging')
  .action(async (options) => {
    try {
      logger.info('Starting Auth0 Tenant Migration...\n');

      // Load and validate configuration
      const config = loadConfig();
      validateConfig(config);

      logger.info(`Source: ${chalk.cyan(config.source.domain)}`);
      logger.info(`Target: ${chalk.cyan(config.target.domain)}`);

      // Debug: Show if dry-run is enabled
      if (options.dryRun) {
        logger.info(`Mode: ${chalk.yellow('DRY RUN (preview only)')}`);
      } else {
        logger.info(`Mode: ${chalk.green('LIVE (will make changes)')}`);
      }
      console.log('');

      // Create clients
      const sourceClient = new Auth0Client(config.source);
      const targetClient = new Auth0Client(config.target);

      // Create orchestrator
      const orchestrator = new MigrationOrchestrator(sourceClient, targetClient, {
        dryRun: options.dryRun === true,
        verbose: options.verbose === true,
      });

      // Run migration
      await orchestrator.migrate();
    } catch (error: any) {
      logger.error(`Migration failed: ${error.message}`);

      if (options.verbose && error.stack) {
        console.error(error.stack);
      }

      process.exit(1);
    }
  });

program
  .command('validate')
  .description('Validate configuration and credentials')
  .action(async () => {
    try {
      logger.info('Validating configuration...\n');

      const config = loadConfig();
      validateConfig(config);

      logger.success('Configuration is valid');
      logger.info(`Source: ${chalk.cyan(config.source.domain)}`);
      logger.info(`Target: ${chalk.cyan(config.target.domain)}`);
      console.log('');

      logger.info('Testing connections...');
      const sourceClient = new Auth0Client(config.source);
      const targetClient = new Auth0Client(config.target);

      const sourceConnected = await sourceClient.testConnection();
      const targetConnected = await targetClient.testConnection();

      if (sourceConnected && targetConnected) {
        logger.success('All connections successful!');
      } else {
        logger.error('Connection validation failed');
        process.exit(1);
      }
    } catch (error: any) {
      logger.error(`Validation failed: ${error.message}`);
      process.exit(1);
    }
  });

program.parse();
