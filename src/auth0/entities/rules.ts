import { EntityHandler, MigrationResult } from '../../types.js';
import { Auth0Client } from '../client.js';
import { logger } from '../../utils/logger.js';

export class RulesHandler implements EntityHandler {
  name = 'Rules';

  async fetch(client: Auth0Client) {
    logger.debug('Fetching rules from source tenant...');
    const rules = await client.getRules();
    return rules.data;
  }

  transform(items: any[], _idMap: Map<string, string>) {
    return items.map((rule) => {
      const transformed: any = {
        name: rule.name,
        script: rule.script,
        order: rule.order,
        enabled: rule.enabled,
        stage: rule.stage,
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

    // Sort by order to maintain execution sequence
    const sortedItems = [...items].sort((a, b) => (a.order || 0) - (b.order || 0));

    for (const item of sortedItems) {
      try {
        await client.createRule(item);
        result.created++;
        logger.debug(`Created rule: ${item.name}`);
      } catch (error: any) {
        result.failed++;
        result.success = false;
        const errorMsg = `Failed to create rule ${item.name}: ${error.message}`;
        result.errors?.push(errorMsg);
        logger.debug(errorMsg);
      }
    }

    return result;
  }
}
