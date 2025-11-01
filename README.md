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

## Usage

The server requires four command-line arguments:

```bash
node dist/index.js <service> <owner_username> <repo_name> <auth_token>
```

### Arguments

- `service`: The Git service (e.g., `github`, `gitlab`, `bitbucket`)
- `owner_username`: Repository owner's username
- `repo_name`: Repository name
- `auth_token`: Codecov authentication token

### Example

```bash
node dist/index.js github myuser myrepo my_codecov_token
```

## MCP Configuration

To use this server with an MCP client, add it to your MCP configuration file:

```json
{
  "mcpServers": {
    "codecov": {
      "command": "node",
      "args": [
        "/path/to/codecov-mcp/dist/index.js",
        "github",
        "your-username",
        "your-repo",
        "your-codecov-token"
      ]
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

# Run in development mode
npm run dev <service> <owner_username> <repo_name> <auth_token>
```

## License

ISC
