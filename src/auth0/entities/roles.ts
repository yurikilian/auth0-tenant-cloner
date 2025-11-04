import { EntityHandler, MigrationResult } from '../../types.js';
import { Auth0Client } from '../client.js';
import { logger } from '../../utils/logger.js';

export class RolesHandler implements EntityHandler {
  name = 'Roles';

  async fetch(client: Auth0Client) {
    logger.debug('Fetching roles from source tenant...');
    const roles = await client.getRoles();
    return roles.data;
  }

  transform(items: any[], _idMap: Map<string, string>) {
    return items.map((role) => {
      const transformed: any = {
        name: role.name,
        description: role.description,
      };

      // Note: Permissions need to be added after role creation
      // as they reference resource servers which should already exist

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
        await client.createRole(item);
        result.created++;
        logger.debug(`Created role: ${item.name}`);
      } catch (error: any) {
        result.failed++;
        result.success = false;
        const errorMsg = `Failed to create role ${item.name}: ${error.message}`;
        result.errors?.push(errorMsg);
        logger.debug(errorMsg);
      }
    }

    return result;
  }
}
