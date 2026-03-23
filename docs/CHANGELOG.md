# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-03-23

### 🔒 Security - BREAKING CHANGES

**IMPORTANTE**: Esta versão adiciona camadas completas de segurança. Para produção, a segurança é **obrigatória**.

#### Added - Security Features

- **Authentication System**
  - API Key authentication (256-bit secure tokens)
  - Support for multiple API keys with different permissions
  - Keys format: `mcp_<64_hex_characters>`
  - CLI tool for key management (`scripts/manage-keys.js`)

- **Authorization (RBAC)**
  - Role-based access control with 3 levels:
    - **ADMIN**: Full access (create instances, send messages, read)
    - **USER**: Operations access (send messages, read) - cannot create instances
    - **READONLY**: Read-only access (list, get info, check status)
  - Granular permission control per API key
  - Tools filtered by user permissions

- **Rate Limiting**
  - Configurable per API key
  - Default: 100 requests/minute
  - Protection against abuse and DDoS attacks
  - Automatic cleanup of expired entries
  - Detailed rate limit feedback in error messages

- **Audit Logging**
  - Complete operation traceability
  - JSONL format for easy parsing
  - Configurable logging levels (successful/failed operations)
  - Automatic daily log rotation
  - Sensitive data sanitization (tokens, passwords)
  - Performance metrics (execution time)

- **Input Validation & Sanitization**
  - Strict validation for all inputs
  - Protection against injection attacks (XSS, SQL injection)
  - Phone number format validation
  - URL validation (only HTTP/HTTPS)
  - Instance name validation (alphanumeric + underscore/hyphen)
  - Message length limits (4096 characters)
  - Automatic sanitization of dangerous characters

- **IP Whitelist** (Optional)
  - IP-based access control per API key
  - Support for multiple IPs per key
  - Useful for production environments

#### Configuration

- **New Environment Variables**:
  - `SECURITY_ENABLED` - Enable/disable security (default: true in production)
  - `MCP_API_KEY` - Single API key for simple setup
  - `MCP_API_KEYS` - JSON array for multiple keys with advanced config
  - `RATE_LIMIT_MAX_REQUESTS` - Max requests per window (default: 100)
  - `RATE_LIMIT_WINDOW_MS` - Time window in milliseconds (default: 60000)
  - `AUDIT_LOG_ENABLED` - Enable audit logging (default: true)
  - `AUDIT_LOG_SUCCESSFUL` - Log successful operations (default: true)
  - `AUDIT_LOG_FAILED` - Log failed operations (default: true)
  - `IP_WHITELIST` - Comma-separated list of allowed IPs

- **Security Classes**:
  - `SecurityMiddleware` - Main security orchestration
  - `AuthenticationService` - API key validation
  - `AuthorizationService` - Permission control (RBAC)
  - `RateLimiter` - Request rate control
  - `AuditLogger` - Operation logging
  - `InputValidator` - Input validation and sanitization

#### Documentation

- **New Documentation Files**:
  - `docs/SECURITY.md` - Complete security guide
    - Development vs Production setup
    - API key generation and management
    - Role permissions table
    - Configuration examples
    - Audit log analysis
    - Troubleshooting security errors
    - Production checklist
  - Updated `.env.example` with security variables
  - Security section in main README

#### Tools

- **API Key Management CLI** (`scripts/manage-keys.js`):
  - `generate` - Generate new secure API keys
  - `list` - List all configured keys (masked)
  - `remove` - Remove a key by index or value
  - `export` - Export keys in MCP_API_KEYS format
  - `help` - Show detailed help
  - Options: `--ips`, `--max-requests`, `--tools`
  - Stores keys in `.mcp-keys.json` (auto-gitignored)

#### Breaking Changes

⚠️ **IMPORTANT**: Default behavior changed for production environments!

- Security is now **ENABLED by default** (`SECURITY_ENABLED=true`)
- API key is **REQUIRED** in production mode
- For development: set `SECURITY_ENABLED=false` in `.env`
- Tools are filtered based on user role/permissions
- All operations are logged by default

#### Migration Guide

**For Development**:
```bash
# .env
SECURITY_ENABLED=false
```

**For Production**:
```bash
# 1. Generate API key
node scripts/manage-keys.js generate admin "Production Key"

# 2. Configure .env
SECURITY_ENABLED=true
MCP_API_KEY=mcp_generated_key_here

# 3. Update MCP client config with MCP_API_KEY
```

#### Updated Files

- `src/index.ts` - Integrated SecurityMiddleware
- `src/shared/config/env.ts` - Added security config
- `src/shared/config/security.ts` - Security configuration loader
- `.gitignore` - Added `.mcp-keys.json`, `logs/`, `audit-*.jsonl`
- `README.md` - Added security section with quickstart
- Version bumped to `2.0.0`

## [1.1.0] - 2026-03-23

### Added
- Azure Web App deployment support
  - GitHub Actions workflow for automatic deployment to Azure (`azure-deploy.yml`)
  - Azure Container Registry (ACR) integration
  - Web App for Containers configuration
- Comprehensive Azure documentation:
  - Complete deployment guide ([AZURE-DEPLOY.md](AZURE-DEPLOY.md))
  - Azure commands cheat sheet ([AZURE-CHEATSHEET.md](AZURE-CHEATSHEET.md))
  - GitHub Secrets configuration guide ([GITHUB-SECRETS.md](GITHUB-SECRETS.md))
- Azure helper script (`azure-helper.sh`) with interactive menu:
  - Automated Azure resources creation
  - Service Principal setup for GitHub Actions
  - Environment variables configuration
  - Manual deployment support
  - Logs viewing
  - Resources status checking
- Makefile commands for Azure operations:
  - `make azure-setup` - Create Azure resources
  - `make azure-github` - Configure GitHub Actions
  - `make azure-deploy` - Manual deployment
  - `make azure-logs` - View logs
  - `make azure-status` - Check resources status
- Azure-specific files:
  - `.env.azure.example` - Environment variables template for Azure
  - `.github/workflows/README.md` - Workflows documentation
- Updated .gitignore with Azure-related files

### Infrastructure
- Azure Container Registry for Docker images
- Azure Web App for Containers hosting
- Automated CI/CD pipeline with GitHub Actions
- Multi-stage Docker builds optimized for Azure

## [1.0.0] - 2024-01-XX

### Added
- Initial release of MCP Evolution API Server
- Clean Architecture implementation with Domain, Application, and Infrastructure layers
- Support for Evolution API v2 integration
- Instance management:
  - Create WhatsApp instances
  - List all instances
  - Get instance information
  - Get connection state
  - Get QR Code for connection
- Message sending:
  - Send text messages
  - Send media messages (image, video, audio, document)
- Complete TypeScript support with full typing
- HTTP Client with Axios
- Error handling with custom domain exceptions
- Environment configuration with Zod validation
- Comprehensive documentation (README, ARCHITECTURE, CONTRIBUTING)
- MCP SDK integration for Model Context Protocol

### Infrastructure
- HttpClient for REST API communication
- EvolutionApiRepository implementing IEvolutionApiRepository interface
- Use Cases for all features following Clean Architecture principles

### Developer Experience
- ESLint configuration for code quality
- TypeScript strict mode enabled
- npm scripts for build, dev, and watch modes
- Example environment configuration

[1.0.0]: https://github.com/your-repo/mcp-evolution-api/releases/tag/v1.0.0
