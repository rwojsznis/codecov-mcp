#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

const FileReportArgsSchema = z.object({
  path: z.string().describe("File path to get coverage report for"),
  branch: z.string().optional().describe("Branch name (optional)"),
});

interface CodecovConfig {
  service: string;
  ownerUsername: string;
  repoName: string;
  authToken: string;
}

class CodecovMCPServer {
  private server: Server;
  private config: CodecovConfig;

  constructor(config: CodecovConfig) {
    this.config = config;
    this.server = new Server(
      {
        name: "codecov-mcp",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: "get_file_coverage",
          description:
            "Get coverage report for a specific file from Codecov. Returns coverage data including line-by-line coverage information.",
          inputSchema: {
            type: "object",
            properties: {
              path: {
                type: "string",
                description: "File path to get coverage report for",
              },
              branch: {
                type: "string",
                description: "Branch name (optional)",
              },
            },
            required: ["path"],
          },
        },
      ],
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      if (request.params.name === "get_file_coverage") {
        const args = FileReportArgsSchema.parse(request.params.arguments);
        return await this.getFileCoverage(args.path, args.branch);
      }

      throw new Error(`Unknown tool: ${request.params.name}`);
    });
  }

  private async getFileCoverage(path: string, branch?: string) {
    const { service, ownerUsername, repoName, authToken } = this.config;

    // Build the API URL with proper encoding
    const encodedService = encodeURIComponent(service);
    const encodedOwner = encodeURIComponent(ownerUsername);
    const encodedRepo = encodeURIComponent(repoName);
    const encodedPath = encodeURIComponent(path);
    
    let url = `https://api.codecov.io/api/v2/${encodedService}/${encodedOwner}/repos/${encodedRepo}/file_report/${encodedPath}`;

    // Add branch as query parameter if provided
    if (branch) {
      url += `?branch=${encodeURIComponent(branch)}`;
    }

    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          content: [
            {
              type: "text",
              text: `Error fetching coverage report: ${response.status} ${response.statusText}\n${errorText}`,
            },
          ],
          isError: true,
        };
      }

      const data = await response.json();

      // Remove irrelevant keys that pollute context
      const { commit_file_url, commit_sha, ...filteredData } = data;

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(filteredData, null, 2),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Error: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Codecov MCP Server running on stdio");
  }
}

// Read configuration from environment variables
const service = process.env.CODECOV_SERVICE;
const ownerUsername = process.env.CODECOV_OWNER;
const repoName = process.env.CODECOV_REPO;
const authToken = process.env.CODECOV_AUTH_TOKEN;

if (!service || !ownerUsername || !repoName || !authToken) {
  console.error("Error: Missing required environment variables");
  console.error("Required environment variables:");
  console.error("  CODECOV_SERVICE - Git service (e.g., github, gitlab, bitbucket)");
  console.error("  CODECOV_OWNER - Repository owner username");
  console.error("  CODECOV_REPO - Repository name");
  console.error("  CODECOV_AUTH_TOKEN - Codecov authentication token");
  process.exit(1);
}

const server = new CodecovMCPServer({
  service,
  ownerUsername,
  repoName,
  authToken,
});

server.run().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
