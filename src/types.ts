/**
 * Type definitions for Auth0 Tenant Cloner
 */

export interface TenantConfig {
  domain: string;
  clientId: string;
  clientSecret: string;
}

export interface AppConfig {
  source: TenantConfig;
  target: TenantConfig;
}

export interface MigrationOptions {
  dryRun?: boolean;
  verbose?: boolean;
  entities?: string[];
}

export interface MigrationResult {
  entity: string;
  success: boolean;
  created: number;
  failed: number;
  skipped: number;
  errors?: string[];
}

export interface MigrationReport {
  results: MigrationResult[];
  startTime: Date;
  endTime?: Date;
  totalSuccess: number;
  totalFailed: number;
}

export interface EntityHandler<T = any> {
  name: string;
  fetch(client: any): Promise<T[]>;
  transform(items: T[], idMap: Map<string, string>): T[];
  create(client: any, items: T[]): Promise<MigrationResult>;
}

export interface IdMapping {
  entityType: string;
  sourceId: string;
  targetId: string;
}
