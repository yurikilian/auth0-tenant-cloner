import { EntityHandler, MigrationResult } from '../../types.js';
import { Auth0Client } from '../client.js';
import { logger } from '../../utils/logger.js';

export class ClientsHandler implements EntityHandler {
  name = 'Clients';

  async fetch(client: Auth0Client) {
    logger.debug('Fetching clients from source tenant...');
    const clients = await client.getClients();

    // Filter out system clients that shouldn't be migrated
    return clients.data.filter((c: any) => !c.global && c.name !== 'All Applications');
  }

  transform(items: any[], _idMap: Map<string, string>) {
    return items.map((client) => {
      const transformed: any = {
        name: client.name,
        description: client.description,
        app_type: client.app_type,
        logo_uri: client.logo_uri,
        callbacks: client.callbacks,
        allowed_origins: client.allowed_origins,
        web_origins: client.web_origins,
        allowed_logout_urls: client.allowed_logout_urls,
        client_metadata: client.client_metadata,
        jwt_configuration: client.jwt_configuration,
        grant_types: client.grant_types,
        token_endpoint_auth_method: client.token_endpoint_auth_method,
        is_first_party: client.is_first_party,
        oidc_conformant: client.oidc_conformant,
        cross_origin_auth: client.cross_origin_auth,
        sso: client.sso,
        sso_disabled: client.sso_disabled,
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
        await client.createClient(item);
        result.created++;
        logger.debug(`Created client: ${item.name}`);
      } catch (error: any) {
        result.failed++;
        result.success = false;
        const errorMsg = `Failed to create client ${item.name}: ${error.message}`;
        result.errors?.push(errorMsg);
        logger.debug(errorMsg);
      }
    }

    return result;
  }
}
