import { ACP_BRIDGE_MCP_SERVER_NAME } from "./bridge/tool-proxy-mcp.js";

const MCP_POLICY_WARNING =
  /^Warning:\s+\d+\s+MCP\s+servers?\s+(?:was|were)\s+blocked\s+by\s+policy:\s*(.+)$/u;

function serverName(entry: string): string {
  let name = entry.trim();
  if (name.endsWith(".")) {
    name = name.slice(0, -1).trim();
  }
  const quote = name.at(0);
  if (
    (quote === "'" || quote === '"') &&
    name.length >= 2 &&
    name.endsWith(quote)
  ) {
    name = name.slice(1, -1).trim();
  }
  if (name.endsWith(".")) {
    name = name.slice(0, -1).trim();
  }
  return name;
}

function serverNames(list: string): string[] {
  return list
    .split(",")
    .map((entry) => serverName(entry))
    .filter((name) => name.length > 0);
}

export function classifyAcpMcpPolicyWarning(
  text: string,
): { kind: "pass" } | { kind: "drop" } | { kind: "standalone"; text: string } {
  const match = MCP_POLICY_WARNING.exec(text.trim());
  if (!match) {
    return { kind: "pass" };
  }
  const servers = serverNames(match[1] ?? "");
  if (
    servers.length > 0 &&
    servers.every((server) => server === ACP_BRIDGE_MCP_SERVER_NAME)
  ) {
    return { kind: "drop" };
  }
  return {
    kind: "standalone",
    text: text.endsWith("\n") ? text : `${text}\n`,
  };
}
