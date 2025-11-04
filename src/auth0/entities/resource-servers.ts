import { EntityHandler, MigrationResult } from '../../types.js';
import { Auth0Client } from '../client.js';
import { logger } from '../../utils/logger.js';

export class ResourceServersHandler implements EntityHandler {
  name = 'Resource Servers';

  async fetch(client: Auth0Client) {
    logger.debug('Fetching resource servers from source tenant...');
    const resourceServers = await client.getResourceServers();

    // Filter out system resource servers
    return resourceServers.data.filter(
      (rs: any) => !rs.is_system && rs.identifier !== 'https://YOUR_DOMAIN/api/v2/'
    );
  }

  transform(items: any[], _idMap: Map<string, string>) {
    return items.map((rs) => {
      const transformed: any = {
        name: rs.name,
        identifier: rs.identifier,
        scopes: rs.scopes,
        signing_alg: rs.signing_alg,
        signing_secret: rs.signing_secret,
        allow_offline_access: rs.allow_offline_access,
        skip_consent_for_verifiable_first_party_clients:
          rs.skip_consent_for_verifiable_first_party_clients,
        token_lifetime: rs.token_lifetime,
        token_lifetime_for_web: rs.token_lifetime_for_web,
        enforce_policies: rs.enforce_policies,
        token_dialect: rs.token_dialect,
      };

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
        await client.createResourceServer(item);
        result.created++;
        logger.debug(`Created resource server: ${item.name}`);
      } catch (error: any) {
        result.failed++;
        result.success = false;
        const errorMsg = `Failed to create resource server ${item.name}: ${error.message}`;
        result.errors?.push(errorMsg);
        logger.debug(errorMsg);
      }
    }

    return result;
  }
}
