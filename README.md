# codecov-mcp

A Model Context Protocol (MCP) server for fetching code coverage reports from Codecov.

## Features

- Fetch file-level coverage reports from Codecov API
- Support for multiple Git services (GitHub, GitLab, Bitbucket, etc.)
- Branch-specific coverage data

## Installation

```bash
npm install
npm run build
```

## Configuration

The server is configured using environment variables:

### Required Environment Variables

- `CODECOV_SERVICE`: The Git service (e.g., `github`, `gitlab`, `bitbucket`)
- `CODECOV_OWNER`: Repository owner's username
- `CODECOV_REPO`: Repository name
- `CODECOV_AUTH_TOKEN`: Codecov authentication token

### Example

```bash
export CODECOV_SERVICE=github
export CODECOV_OWNER=myuser
export CODECOV_REPO=myrepo
export CODECOV_AUTH_TOKEN=my_codecov_token

node dist/index.js
```

## MCP Configuration

To use this server with an MCP client, add it to your MCP configuration file:

```json
{
  "mcpServers": {
    "codecov": {
      "command": "node",
      "args": ["/path/to/codecov-mcp/dist/index.js"],
      "env": {
        "CODECOV_SERVICE": "github",
        "CODECOV_OWNER": "your-username",
        "CODECOV_REPO": "your-repo",
        "CODECOV_AUTH_TOKEN": "your-codecov-token"
      }
    }
  }
}
```

See `mcp-config.example.json` for a template.

## Tools

### get_file_coverage

Retrieves coverage report for a specific file from Codecov.

**Parameters:**
- `path` (required): File path to get coverage report for
- `branch` (optional): Branch name for branch-specific coverage

**Example:**

```json
{
  "path": "src/index.ts",
  "branch": "main"
}
```

**Note:** The response excludes `commit_file_url` and `commit_sha` fields to reduce context pollution.

## API Reference

This server uses the Codecov API endpoint:
```
https://api.codecov.io/api/v2/{service}/{owner_username}/repos/{repo_name}/file_report/{path}
```

Documentation: https://docs.codecov.com/reference/repos_file_report_retrieve

## Development

```bash
# Build the project
npm run build

# Run in development mode (with environment variables set)
CODECOV_SERVICE=github CODECOV_OWNER=myuser CODECOV_REPO=myrepo CODECOV_AUTH_TOKEN=mytoken npm run dev
```

## License

ISC
