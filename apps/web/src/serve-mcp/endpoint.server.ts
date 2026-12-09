import { requireMcpAuth } from "@better-auth/mcp";
import { createMcpHandler } from "@modelcontextprotocol/server";

import { auth } from "#/auth/index.server";
import { MCP_URL } from "#/config/index.server";

import { buildServer } from "./build-server.server.ts";

export const serveMcp = (request: Request): Promise<Response> =>
  requireMcpAuth(auth, (authorized) => createMcpHandler(buildServer).fetch(authorized), {
    resource: MCP_URL,
  })(request);
