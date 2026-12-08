#!/usr/bin/env node
/**
 * Zero-dependency Model Context Protocol (MCP) stdio server for Shopee Global API (8 Markets).
 * Protocol: JSON-RPC 2.0 over newline-delimited stdio (compatible with Claude Desktop, Cursor, Windsurf, Smithery).
 * Runtime: Node.js 18+ (uses native fetch, zero npm dependencies).
 */
import readline from "node:readline";

const HOST = process.env.SHOPEE_RAPIDAPI_HOST || "shopee-e-commerce-live-affiliate-intelligence.p.rapidapi.com";
const API_KEY = process.env.RAPIDAPI_KEY || "";

const TOOLS = [
  {
    name: "shopee_product_detail",
    description: "Get live Shopee product price, stock, ratings, exact unrounded historical sold count, monthly velocity & vouchers across 8 markets (vn, id, th, ph, my, sg, tw, br).",
    inputSchema: {
      type: "object",
      properties: {
        country: { type: "string", description: "Market code: vn, id, th, ph, my, sg, tw, br", default: "vn" },
        url: { type: "string", description: "Full Shopee product URL (e.g. https://shopee.vn/product/37251933/41412722725)" },
        shop_id: { type: "string", description: "Optional numeric shop_id (if url omitted)" },
        item_id: { type: "string", description: "Optional numeric item_id (if url omitted)" },
      },
      required: ["country"],
    },
  },
  {
    name: "shopee_shop_profile",
    description: "Get Shopee seller storefront profile, follower count, response rate, rating & official mall status.",
    inputSchema: {
      type: "object",
      properties: {
        country: { type: "string", default: "vn" },
        shop_id: { type: "string", description: "Numeric Shopee shop_id" },
      },
      required: ["country", "shop_id"],
    },
  },
  {
    name: "shopee_daily_discover",
    description: "Fetch trending daily discover & hot-pick SKUs for a Shopee country market.",
    inputSchema: {
      type: "object",
      properties: {
        country: { type: "string", default: "vn" },
        limit: { type: "integer", default: 10 },
      },
      required: ["country"],
    },
  },
  {
    name: "shopee_search_keywords",
    description: "Get live buyer autocomplete search keywords and demand hints on Shopee.",
    inputSchema: {
      type: "object",
      properties: {
        country: { type: "string", default: "vn" },
        q: { type: "string", description: "Seed keyword (e.g. iphone, skincare)" },
      },
      required: ["country", "q"],
    },
  },
  {
    name: "shopee_batch_products",
    description: "Batch-fetch up to 20 Shopee product details in a single API call.",
    inputSchema: {
      type: "object",
      properties: {
        country: { type: "string", default: "vn" },
        urls: { type: "array", items: { type: "string" }, description: "Array of Shopee product URLs (max 20)" },
      },
      required: ["country", "urls"],
    },
  },
  {
    name: "shopee_affiliate_offer",
    description: "Check Shopee affiliate commission rate and generate tracking offer metadata for a product.",
    inputSchema: {
      type: "object",
      properties: {
        country: { type: "string", default: "vn" },
        url: { type: "string", description: "Shopee product URL" },
      },
      required: ["country", "url"],
    },
  },
];

async function callRapidApi(path, params = {}, method = "GET", body = null) {
  if (!API_KEY) {
    throw new Error("Missing RAPIDAPI_KEY environment variable. Get a key at https://rapidapi.com/Techssss/api/shopee-e-commerce-live-affiliate-intelligence");
  }
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  }
  const query = qs.toString() ? `?${qs.toString()}` : "";
  const url = `https://${HOST}${path}${query}`;
  const opts = {
    method,
    headers: {
      "X-RapidAPI-Key": API_KEY,
      "X-RapidAPI-Host": HOST,
      Accept: "application/json",
      "User-Agent": "jistudio-shopee-mcp/1.0",
    },
  };
  if (body !== null) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(url, opts);
  const text = await res.text();
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

async function executeTool(name, args = {}) {
  const country = args.country || "vn";
  switch (name) {
    case "shopee_product_detail":
      return callRapidApi("/v1/rapidapi/product/detail", {
        country,
        url: args.url,
        shop_id: args.shop_id,
        item_id: args.item_id,
      });
    case "shopee_shop_profile":
      return callRapidApi("/v1/rapidapi/shop/profile", { country, shop_id: args.shop_id });
    case "shopee_daily_discover":
      return callRapidApi("/v1/rapidapi/trends/daily-discover", { country, limit: args.limit || 10 });
    case "shopee_search_keywords":
      return callRapidApi("/v1/rapidapi/trends/search-keywords", { country, q: args.q });
    case "shopee_batch_products":
      return callRapidApi("/v1/rapidapi/products/batch", { country }, "POST", { country, urls: args.urls || [] });
    case "shopee_affiliate_offer":
      return callRapidApi("/v1/rapidapi/affiliate/offer", { country, url: args.url });
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }
  const { id, method, params } = req;
  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return;
  }
  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "jistudio-shopee-mcp-server", version: "1.0.0" },
        },
      });
      return;
    }
    if (method === "ping") {
      send({ jsonrpc: "2.0", id, result: {} });
      return;
    }
    if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }
    if (method === "tools/call") {
      const result = await executeTool(params?.name, params?.arguments || {});
      send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
        },
      });
      return;
    }
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
  } catch (err) {
    send({
      jsonrpc: "2.0",
      id,
      result: {
        isError: true,
        content: [{ type: "text", text: String(err?.message || err) }],
      },
    });
  }
});
