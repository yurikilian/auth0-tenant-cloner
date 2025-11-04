import dotenv from 'dotenv';
import { AppConfig } from './types.js';

dotenv.config();

export function loadConfig(): AppConfig {
  const requiredEnvVars = [
    'SOURCE_DOMAIN',
    'SOURCE_CLIENT_ID',
    'SOURCE_CLIENT_SECRET',
    'TARGET_DOMAIN',
    'TARGET_CLIENT_ID',
    'TARGET_CLIENT_SECRET',
  ];

  const missing = requiredEnvVars.filter((varName) => !process.env[varName]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        'Please create a .env file with the required configuration.'
    );
  }

  return {
    source: {
      domain: process.env.SOURCE_DOMAIN!,
      clientId: process.env.SOURCE_CLIENT_ID!,
      clientSecret: process.env.SOURCE_CLIENT_SECRET!,
    },
    target: {
      domain: process.env.TARGET_DOMAIN!,
      clientId: process.env.TARGET_CLIENT_ID!,
      clientSecret: process.env.TARGET_CLIENT_SECRET!,
    },
  };
}

export function validateConfig(config: AppConfig): void {
  if (config.source.domain === config.target.domain) {
    throw new Error('Source and target domains must be different');
  }

  // Validate domain format
  const domainRegex = /^[a-zA-Z0-9-]+\.auth0\.com$/;

  if (!domainRegex.test(config.source.domain) && !config.source.domain.includes('.')) {
    throw new Error(`Invalid source domain format: ${config.source.domain}`);
  }

  if (!domainRegex.test(config.target.domain) && !config.target.domain.includes('.')) {
    throw new Error(`Invalid target domain format: ${config.target.domain}`);
  }
}
