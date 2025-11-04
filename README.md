# Auth0 Tenant Cloner

A TypeScript-based CLI tool to migrate all entities from one Auth0 tenant to another using the Auth0 Management API.

## Overview

This tool helps you clone/migrate all configuration and entities from a source Auth0 tenant to a target Auth0 tenant. It's particularly useful for:

- Setting up staging/development environments
- Migrating between Auth0 regions
- Creating tenant backups
- Replicating tenant configurations

## Features

- Migrate all Auth0 entities including:
  - Clients (Applications)
  - Resource Servers (APIs)
  - Connections
  - Rules
  - Actions
  - Roles
  - Organizations
  - Branding
  - Email Templates
  - And more...

## Prerequisites

- Node.js v22.x or higher
- Auth0 Management API credentials for both source and target tenants
  - Domain
  - Client ID
  - Client Secret

## Installation

```bash
npm install
npm run build
```

## Configuration

Create a `.env` file in the root directory with the following variables:

```env
# Source Tenant
SOURCE_DOMAIN=your-source-tenant.auth0.com
SOURCE_CLIENT_ID=your-source-client-id
SOURCE_CLIENT_SECRET=your-source-client-secret

# Target Tenant
TARGET_DOMAIN=your-target-tenant.auth0.com
TARGET_CLIENT_ID=your-target-client-id
TARGET_CLIENT_SECRET=your-target-client-secret
```

### Getting Auth0 Credentials

1. Go to your Auth0 Dashboard
2. Navigate to Applications → Applications
3. Create a new Machine to Machine Application
4. Authorize it for the Auth0 Management API
5. Grant all necessary scopes (read and create permissions)
6. Note the Domain, Client ID, and Client Secret

## Usage

### Development Mode

```bash
npm run dev -- clone
```

### Production Mode

```bash
npm run build
npm start clone
```

### CLI Options

```bash
auth0-clone clone [options]

Options:
  -s, --source <tenant>   Source tenant domain
  -t, --target <tenant>   Target tenant domain
  --dry-run              Preview changes without applying them
  -h, --help             Display help information
```

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build the project
npm run build

# Watch mode for development
npm run watch

# Clean build artifacts
npm run clean
```

## Project Structure

```
auth0-tenant-cloner/
├── src/
│   ├── cli.ts              # CLI entry point
│   ├── config.ts           # Configuration management
│   ├── auth0/
│   │   ├── client.ts       # Auth0 API client wrapper
│   │   └── entities/       # Entity-specific handlers
│   ├── migrator/
│   │   ├── orchestrator.ts # Migration orchestration
│   │   └── strategies/     # Migration strategies
│   └── utils/
│       ├── logger.ts       # Logging utilities
│       └── validation.ts   # Input validation
├── dist/                   # Compiled output
├── package.json
├── tsconfig.json
└── README.md
```

## Security Considerations

- Never commit `.env` files or credentials
- Use environment variables or secure secret management
- Review all changes in dry-run mode before applying
- Ensure proper API permissions are granted
- Consider rate limiting for large tenants

## Limitations

- Some Auth0 entities may have dependencies that require specific migration order
- Certain system-generated values cannot be cloned (e.g., IDs, timestamps)
- Rate limits apply based on your Auth0 subscription

## Contributing

Contributions are welcome! Please ensure all TypeScript code passes type checking and follows the project's coding standards.

## License

MIT

## Support

For issues and questions, please create an issue in the repository.
