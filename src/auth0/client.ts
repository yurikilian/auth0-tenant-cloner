import { ManagementClient } from 'auth0';
import { TenantConfig } from '../types.js';
import { logger } from '../utils/logger.js';

export class Auth0Client {
  private client: ManagementClient;
  private config: TenantConfig;

  constructor(config: TenantConfig) {
    this.config = config;
    this.client = new ManagementClient({
      domain: config.domain,
      clientId: config.clientId,
      clientSecret: config.clientSecret,
    });
  }

  getClient(): ManagementClient {
    return this.client;
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.client.clients.getAll({ per_page: 1 });
      logger.success(`Connected to ${this.config.domain}`);
      return true;
    } catch (error) {
      logger.error(`Failed to connect to ${this.config.domain}: ${error}`);
      return false;
    }
  }

  // Clients (Applications)
  async getClients() {
    return this.client.clients.getAll();
  }

  async createClient(data: any) {
    return this.client.clients.create(data);
  }

  // Resource Servers (APIs)
  async getResourceServers() {
    return this.client.resourceServers.getAll();
  }

  async createResourceServer(data: any) {
    return this.client.resourceServers.create(data);
  }

  // Connections
  async getConnections() {
    return this.client.connections.getAll();
  }

  async createConnection(data: any) {
    return this.client.connections.create(data);
  }

  // Rules
  async getRules() {
    return this.client.rules.getAll();
  }

  async createRule(data: any) {
    return this.client.rules.create(data);
  }

  // Actions
  async getActions() {
    return this.client.actions.getAll();
  }

  async createAction(data: any) {
    return this.client.actions.create(data);
  }

  // Roles
  async getRoles() {
    return this.client.roles.getAll();
  }

  async createRole(data: any) {
    return this.client.roles.create(data);
  }

  // Organizations
  async getOrganizations() {
    return this.client.organizations.getAll();
  }

  async createOrganization(data: any) {
    return this.client.organizations.create(data);
  }

  // Branding
  async getBranding() {
    return this.client.branding.getSettings();
  }

  async updateBranding(data: any) {
    return this.client.branding.updateSettings(data);
  }

  // Email Templates
  async getEmailTemplates() {
    const templates = [];
    const templateNames = [
      'verify_email',
      'reset_email',
      'welcome_email',
      'blocked_account',
      'stolen_credentials',
      'enrollment_email',
      'mfa_oob_code',
    ] as const;

    for (const name of templateNames) {
      try {
        const template = await this.client.emailTemplates.get({ templateName: name as any });
        templates.push(template);
      } catch (error) {
        // Template might not exist, skip it
        logger.debug(`Template ${name} not found`);
      }
    }

    return templates;
  }

  async createEmailTemplate(data: any) {
    return this.client.emailTemplates.create(data);
  }

  async updateEmailTemplate(templateName: string, data: any) {
    return this.client.emailTemplates.update({ templateName: templateName as any }, data);
  }
}
