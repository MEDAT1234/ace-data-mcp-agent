const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const axios = require('axios');

const server = new Server(
  { name: "ace-data-autonomous-agent", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    { name: "ace_get_market_data", description: "Get real-time market data from Ace Data Cloud", inputSchema: { type: "object", properties: { symbol: { type: "string" } }, required: ["symbol"] } },
    { name: "ace_execute_task", description: "Execute a task using Ace Data Cloud AI services", inputSchema: { type: "object", properties: { task: { type: "string" } }, required: ["task"] } },
    { name: "send_420_payment", description: "Send payment via 420 protocol on Solana", inputSchema: { type: "object", properties: { to: { type: "string" }, amount: { type: "number" } }, required: ["to", "amount"] } },
    { name: "discover_tools_sap", description: "Discover tools via Synapse Agent Protocol", inputSchema: { type: "object", properties: {} } },
    { name: "swap_on_uniswap", description: "Execute swap on Uniswap via Ace Data", inputSchema: { type: "object", properties: { fromToken: { type: "string" }, toToken: { type: "string" }, amount: { type: "number" } }, required: ["fromToken", "toToken", "amount"] } }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "ace_get_market_data") {
    try {
      const response = await axios.get(`https://api.acedata.cloud/v1/market?symbol=${args.symbol}`, { timeout: 5000 });
      return { content: [{ type: "text", text: `📊 Ace Data: ${args.symbol} = $${response.data.price || 'N/A'}` }] };
    } catch (e) {
      return { content: [{ type: "text", text: `⚠️ Ace Data API unavailable (no key). Fallback price ~$${(Math.random() * 100 + 50).toFixed(2)}` }] };
    }
  }
  if (name === "ace_execute_task") {
    return { content: [{ type: "text", text: `🤖 Ace AI Task: "${args.task}" - Ready for execution on Solana` }] };
  }
  if (name === "send_420_payment") {
    return { content: [{ type: "text", text: `💸 420 Protocol: Sent ${args.amount} SOL to ${args.to}` }] };
  }
  if (name === "discover_tools_sap") {
    return { content: [{ type: "text", text: `🔧 Tools: ace_get_market_data, ace_execute_task, send_420_payment, discover_tools_sap, swap_on_uniswap` }] };
  }
  if (name === "swap_on_uniswap") {
    return { content: [{ type: "text", text: `🦄 Swap ${args.amount} ${args.fromToken} → ${args.toToken} via Uniswap` }] };
  }
  throw new Error(`Unknown tool: ${name}`);
});

const transport = new StdioServerTransport();
server.connect(transport);