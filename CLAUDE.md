# Auth0 Tenant Cloner - AI Context

## Project Purpose

This is a TypeScript-based Node.js CLI tool designed to migrate all entities from one Auth0 tenant to another using the Auth0 Management API v2.

## Technical Stack

- **Runtime**: Node.js v22.x (LTS)
- **Language**: TypeScript 5.7+
- **CLI Framework**: Commander.js
- **Auth0 SDK**: auth0 npm package
- **HTTP Client**: Axios (for additional API calls)
- **UI/UX**: ora (spinners), chalk (colors)

## Architecture

### Core Components

1. **CLI Layer** (`src/cli.ts`)
   - Command-line interface using Commander.js
   - Handles user input and command routing
   - Displays progress and results

2. **Configuration** (`src/config.ts`)
   - Environment variable loading with dotenv
   - Validation of required credentials
   - Configuration object management

3. **Auth0 Client** (`src/auth0/client.ts`)
   - Wrapper around Auth0 Management API
   - Handles authentication and token management
   - Provides type-safe API methods

4. **Migration Orchestrator** (`src/migrator/orchestrator.ts`)
   - Coordinates the migration process
   - Manages entity dependencies
   - Handles error recovery and rollback

5. **Entity Handlers** (`src/auth0/entities/`)
   - Specialized handlers for each Auth0 entity type
   - Extraction logic from source tenant
   - Transformation and creation logic for target tenant

## Auth0 Entities to Migrate

The tool should handle these Auth0 entities (in order of dependencies):

1. **Resource Servers** (APIs) - No dependencies
2. **Connections** - No dependencies
3. **Clients** (Applications) - May reference resource servers
4. **Rules** - Can reference clients and connections
5. **Actions/Flows** - Newer alternative to rules
6. **Roles** - May reference resource servers
7. **Permissions** - Associated with resource servers
8. **Organizations** - May reference connections
9. **Branding** - Theme, logo, colors
10. **Email Templates** - Verification, welcome emails
11. **Guardian** - MFA configuration
12. **Tenant Settings** - General settings

## Key Design Patterns

### 1. Entity Handler Pattern

Each entity type has its own handler with:
- `fetch()`: Retrieve from source
- `transform()`: Prepare for target
- `create()`: Create in target
- `validate()`: Check if migration was successful

### 2. Dependency Resolution

Entities are migrated in order to respect dependencies:
- Resource Servers before Clients
- Connections before Organizations
- Etc.

### 3. Error Handling

- Graceful degradation for non-critical entities
- Detailed logging of failures
- Option to continue or halt on errors

### 4. Dry Run Mode

- Preview all changes before applying
- Show what would be created/updated
- Validate credentials and permissions

## API Authentication

Both source and target tenants require:
- Management API Client credentials (client_credentials grant)
- Sufficient scopes for read/write operations

## Development Guidelines

1. **Type Safety**: Use strict TypeScript, no `any` types
2. **Error Handling**: Always handle API errors gracefully
3. **Logging**: Use consistent logging patterns
4. **Rate Limiting**: Respect Auth0 rate limits
5. **Testing**: Consider adding tests for critical paths
6. **Documentation**: Keep README and code comments updated

## Common Challenges

1. **ID References**: Auth0 generates new IDs in target tenant
   - Solution: Build an ID mapping table during migration

2. **Secrets**: Client secrets can't be read via API
   - Solution: Generate new secrets, warn user to update apps

3. **Rate Limits**: Large tenants may hit API limits
   - Solution: Implement retry logic with exponential backoff

4. **Circular Dependencies**: Some entities reference each other
   - Solution: Two-pass migration (create, then update references)

## Environment Variables

```
SOURCE_DOMAIN=tenant1.auth0.com
SOURCE_CLIENT_ID=xxx
SOURCE_CLIENT_SECRET=xxx
TARGET_DOMAIN=tenant2.auth0.com
TARGET_CLIENT_ID=xxx
TARGET_CLIENT_SECRET=xxx
```

## Future Enhancements

- Selective entity migration (choose which entities to migrate)
- Incremental updates (sync changes instead of full clone)
- Export/Import to JSON (backup and restore)
- Diff mode (compare two tenants)
- Rollback capability
- Migration reports and statistics

## Useful Links

- [Auth0 Management API v2](https://auth0.com/docs/api/management/v2)
- [Auth0 Node.js SDK](https://github.com/auth0/node-auth0)
- [Commander.js Documentation](https://github.com/tj/commander.js)
