# Shopee MCP Server — 8 Markets, Exact Unrounded Sold Count, Live Bags & Affiliate

[![Shopee Global MCP Server — Claude Desktop & Cursor](https://api.apify.com/v2/key-value-stores/0J5jsCbmj4kPfyj6H/records/rapid-shopee-hero-v1.png)](https://rapidapi.com/Techssss/api/shopee-e-commerce-live-affiliate-intelligence/playground)

Zero-dependency **Model Context Protocol (MCP)** server (`Node.js 18+` over `stdio` JSON-RPC 2.0) letting **Claude Desktop, Cursor, Windsurf, and AI Agents** query live **Shopee** product pricing, **exact unrounded historical sold counts**, monthly sales velocity, seller profiles, trending keywords, and affiliate commissions across all **8 markets (`VN, ID, TH, PH, MY, SG, TW, BR`)**.

- **Zero `npm install` bloat** — pure Node.js 18+ ESM (`node:readline` + native `fetch`)
- **6 Live MCP Tools**: `shopee_product_detail`, `shopee_shop_profile`, `shopee_daily_discover`, `shopee_search_keywords`, `shopee_batch_products`, `shopee_affiliate_offer`
- **No cookies, no headless browser, sub-second edge responses**

<p>
<a href="https://rapidapi.com/Techssss/api/shopee-e-commerce-live-affiliate-intelligence/playground"><img src="https://api.apify.com/v2/key-value-stores/0J5jsCbmj4kPfyj6H/records/rapid-shopee-cta-v1.png" width="268" height="48" alt="Get Shopee RapidAPI Key →"></a>
</p>

> **Need bulk scheduled CSV/JSON exports?** Run directly on [Apify Store (`jistudio/shopee-scraper`)](https://apify.com/jistudio/shopee-scraper).
>
> **Running 500K–10M+ requests/month (Direct B2B)?** Skip marketplace rate limits & fees — get a dedicated **Cloudflare Edge Worker** with a live `/usage` quota dashboard and custom JSON schema at [jistudiodev.github.io/pricing](https://jistudiodev.github.io/pricing/) or email `johnowenst1@gmail.com`.

---

## Setup in 30 Seconds

```bash
git clone https://github.com/jistudiodev/shopee-mcp-server.git
cd shopee-mcp-server
```

### Claude Desktop / Cursor (`configs/claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "shopee-global": {
      "command": "node",
      "args": ["/path/to/shopee-mcp-server/bin/shopee-mcp.mjs"],
      "env": {
        "RAPIDAPI_KEY": "YOUR_RAPIDAPI_KEY"
      }
    }
  }
}
```

### Example Prompts in Claude / Cursor

- *"Check the live price, stock, and exact unrounded sold count for `https://shopee.vn/product/37251933/41412722725`."*
- *"Show me the top 10 daily trending picks on Shopee Indonesia (`id`) and check buyer search keywords for `skincare`."*
- *"Compare these 5 Shopee Vietnam product URLs in one batch call and rank them by monthly sales velocity."*

---

## Available MCP Tools

| Tool | Description | Key Parameters |
| :--- | :--- | :--- |
| `shopee_product_detail` | Exact unrounded sold count, monthly velocity, live price, stock & vouchers | `country`, `url` (or `shop_id` + `item_id`) |
| `shopee_shop_profile` | Storefront rating, follower count, official mall badge & response rate | `country`, `shop_id` |
| `shopee_daily_discover` | Country daily trending & flash-sale picks | `country`, `limit` |
| `shopee_search_keywords` | Live buyer search autocomplete & intent keywords | `country`, `q` |
| `shopee_batch_products` | Batch-inspect up to 20 SKUs in 1 call | `country`, `urls[]` |
| `shopee_affiliate_offer` | Affiliate commission rate & offer lookup | `country`, `url` |

---

## JiStudio Ecosystem

- **SDKs & Workflows**: [`shopee-api-sdk`](https://github.com/jistudiodev/shopee-api-sdk) · [`free-n8n-ecommerce-workflows`](https://github.com/jistudiodev/free-n8n-ecommerce-workflows) · [`tiktok-shop-mcp`](https://github.com/jistudiodev/tiktok-shop-mcp)
- **License**: MIT — Independent public e-commerce research MCP server; not affiliated with Shopee or Sea Limited.
