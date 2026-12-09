import { env } from "cloudflare:workers";

/** @hime5 web.config.site.mcp-path */
const MCP_PATH = "/mcp";

/** @hime5 web.config.site.mcp-url */
export const MCP_URL = `${env.SITE_ORIGIN}${MCP_PATH}`;
