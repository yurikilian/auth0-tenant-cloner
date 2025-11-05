import { Auth0Client } from '../auth0/client.js';
import { MigrationOptions, MigrationReport, EntityHandler } from '../types.js';
import { logger } from '../utils/logger.js';
import ora from 'ora';

// Import entity handlers
import { ResourceServersHandler } from '../auth0/entities/resource-servers.js';
import { ConnectionsHandler } from '../auth0/entities/connections.js';
import { ClientsHandler } from '../auth0/entities/clients.js';
import { RulesHandler } from '../auth0/entities/rules.js';
import { RolesHandler } from '../auth0/entities/roles.js';

export class MigrationOrchestrator {
  private sourceClient: Auth0Client;
  private targetClient: Auth0Client;
  private options: MigrationOptions;
  private idMap: Map<string, string>;
  private handlers: EntityHandler[];

  constructor(
    sourceClient: Auth0Client,
    targetClient: Auth0Client,
    options: MigrationOptions = {}
  ) {
    this.sourceClient = sourceClient;
    this.targetClient = targetClient;
    this.options = options;
    this.idMap = new Map();

    // Define handlers in dependency order
    this.handlers = [
      new ResourceServersHandler(),
      new ConnectionsHandler(),
      new ClientsHandler(),
      new RulesHandler(),
      new RolesHandler(),
    ];
  }

  async migrate(): Promise<MigrationReport> {
    const report: MigrationReport = {
      results: [],
      startTime: new Date(),
      totalSuccess: 0,
      totalFailed: 0,
    };

    logger.section('Auth0 Tenant Migration');

    // Test connections
    logger.info('Testing connections...');
    const sourceConnected = await this.sourceClient.testConnection();
    const targetConnected = await this.targetClient.testConnection();

    if (!sourceConnected || !targetConnected) {
      throw new Error('Failed to connect to one or both tenants');
    }

    console.log('');

    if (this.options.dryRun) {
      logger.warning('🔍 DRY RUN MODE - No changes will be made');
      logger.info('This is a preview only. The target tenant will not be modified.');
      console.log('');
    }

    // Migrate each entity type
    for (const handler of this.handlers) {
      const spinner = ora(`Migrating ${handler.name}...`).start();

      try {
        // Fetch entities from source
        const sourceEntities = await handler.fetch(this.sourceClient);
        spinner.text = `Fetched ${sourceEntities.length} ${handler.name}`;

        if (sourceEntities.length === 0) {
          spinner.info(`No ${handler.name} to migrate`);
          continue;
        }

        // Transform entities
        const transformedEntities = handler.transform(sourceEntities, this.idMap);

        // DRY RUN: Only preview, don't create
        if (this.options.dryRun === true) {
          spinner.succeed(`[DRY RUN] Would migrate ${transformedEntities.length} ${handler.name}`);
          report.results.push({
            entity: handler.name,
            success: true,
            created: transformedEntities.length,
            failed: 0,
            skipped: 0,
          });

          // Update total for dry run preview
          report.totalSuccess += transformedEntities.length;
        } else {
          // ACTUAL MIGRATION: Create entities in target
          const result = await handler.create(this.targetClient, transformedEntities);
          report.results.push(result);

          if (result.failed > 0) {
            spinner.fail(
              `${handler.name}: ${result.created} created, ${result.failed} failed`
            );
            if (result.errors && result.errors.length > 0) {
              result.errors.forEach((err) => logger.error(`  ${err}`));
            }
          } else {
            spinner.succeed(`${handler.name}: ${result.created} created`);
          }

          report.totalSuccess += result.created;
          report.totalFailed += result.failed;
        }
      } catch (error: any) {
        spinner.fail(`Failed to migrate ${handler.name}: ${error.message}`);
        report.results.push({
          entity: handler.name,
          success: false,
          created: 0,
          failed: 1,
          skipped: 0,
          errors: [error.message],
        });
        report.totalFailed++;
      }
    }

    report.endTime = new Date();

    // Summary
    this.printSummary(report);

    return report;
  }

  private printSummary(report: MigrationReport): void {
    logger.section('Migration Summary');

    const duration = report.endTime
      ? (report.endTime.getTime() - report.startTime.getTime()) / 1000
      : 0;

    logger.info(`Duration: ${duration.toFixed(2)} seconds`);

    if (!this.options.dryRun) {
      logger.info(`Total entities created: ${report.totalSuccess}`);
      if (report.totalFailed > 0) {
        logger.error(`Total entities failed: ${report.totalFailed}`);
      }
    }

    console.log('');

    // Detailed results
    for (const result of report.results) {
      logger.result(result.entity, result.created, result.failed, result.skipped);
    }

    console.log('');

    if (this.options.dryRun) {
      logger.warning('⚠️  DRY RUN COMPLETE - No actual changes were made to the target tenant.');
      logger.info('Run the command again without --dry-run to perform the actual migration.');
    } else if (report.totalFailed === 0) {
      logger.success('✅ Migration completed successfully!');
    } else {
      logger.warning('⚠️  Migration completed with some errors. Please review the logs.');
    }
  }
}
