import { EntityHandler, MigrationResult } from '../../types.js';
import { Auth0Client } from '../client.js';
import { logger } from '../../utils/logger.js';

export class ConnectionsHandler implements EntityHandler {
  name = 'Connections';

  async fetch(client: Auth0Client) {
    logger.debug('Fetching connections from source tenant...');
    const connections = await client.getConnections();
    return connections.data;
  }

  transform(items: any[], _idMap: Map<string, string>) {
    return items.map((conn) => {
      const transformed: any = {
        name: conn.name,
        strategy: conn.strategy,
        options: conn.options,
        enabled_clients: conn.enabled_clients,
        realms: conn.realms,
        metadata: conn.metadata,
        is_domain_connection: conn.is_domain_connection,
      };

      // Remove sensitive data that can't be migrated
      if (transformed.options) {
        delete transformed.options.client_secret;
        delete transformed.options.signing_cert;
        delete transformed.options.signing_key;
        // Keep most other options as they are configuration, not secrets
      }

      // Remove undefined values
      Object.keys(transformed).forEach(
        (key) => transformed[key] === undefined && delete transformed[key]
      );

      return transformed;
    });
  }

  async create(client: Auth0Client, items: any[]): Promise<MigrationResult> {
    const result: MigrationResult = {
      entity: this.name,
      success: true,
      created: 0,
      failed: 0,
      skipped: 0,
      errors: [],
    };

    for (const item of items) {
      try {
        await client.createConnection(item);
        result.created++;
        logger.debug(`Created connection: ${item.name}`);
      } catch (error: any) {
        result.failed++;
        result.success = false;
        const errorMsg = `Failed to create connection ${item.name}: ${error.message}`;
        result.errors?.push(errorMsg);
        logger.debug(errorMsg);
      }
    }

    return result;
  }
}
