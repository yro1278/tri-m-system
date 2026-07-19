const SalesModel = require('../models/salesModel');
const InventoryModel = require('../models/inventoryModel');
const SupplierModel = require('../models/supplierModel');
const PurchaseOrderModel = require('../models/purchaseOrderModel');
const KpiModel = require('../models/kpiModel');
const MerchandiseModel = require('../models/merchandiseModel');
const PosModel = require('../models/posModel');

const XAI_API_URL = 'https://api.x.ai/v1/responses';
const XAI_MODEL = 'grok-4.5';
const API_TIMEOUT_MS = 60_000;
const MAX_RETRIES = 3;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

let cache = { data: null, timestamp: 0 };

function isCacheValid() {
  return cache.data && (Date.now() - cache.timestamp) < CACHE_TTL_MS;
}

function setCache(data) {
  cache = { data, timestamp: Date.now() };
}

function clearCache() {
  cache = { data: null, timestamp: 0 };
}

async function collectBusinessData() {
  const [
    salesTrend,
    categoryBreakdown,
    topProducts,
    salesSummary,
    transactions,
    inventorySummary,
    lowStock,
    inventoryItems,
    supplierMetrics,
    supplierCount,
    purchaseOrderSummary,
    purchaseOrders,
    kpis,
    merchandiseSummary,
    merchandise,
    topSellingProducts,
  ] = await Promise.all([
    SalesModel.getTrendData().catch(() => []),
    SalesModel.getCategoryBreakdown().catch(() => []),
    SalesModel.getTopProducts(10).catch(() => []),
    SalesModel.getSummary().catch(() => ({})),
    SalesModel.getTransactions({ limit: 20 }).catch(() => []),
    InventoryModel.getSummary().catch(() => ({})),
    InventoryModel.getLowStock().catch(() => []),
    InventoryModel.findAll({ limit: 20 }).catch(() => []),
    SupplierModel.getMetrics().catch(() => []),
    SupplierModel.count().catch(() => 0),
    PurchaseOrderModel.getSummary().catch(() => ({})),
    PurchaseOrderModel.findAll({ limit: 20 }).catch(() => []),
    KpiModel.findAll().catch(() => []),
    MerchandiseModel.getSummary().catch(() => ({})),
    MerchandiseModel.findAll({ limit: 20 }).catch(() => []),
    PosModel.getTopSellingProducts().catch(() => []),
  ]);

  return {
    salesTrend,
    categoryBreakdown,
    topProducts,
    salesSummary,
    recentTransactions: transactions,
    inventorySummary,
    lowStockItems: lowStock,
    inventoryItems,
    supplierMetrics,
    supplierCount,
    purchaseOrderSummary,
    recentPurchaseOrders: purchaseOrders,
    kpis,
    merchandiseSummary,
    merchandiseCatalog: merchandise,
    topSellingProducts,
  };
}

function buildPrompt(data) {
  return `You are an expert business analyst AI for a retail merchandising company. Analyze the following REAL business data from the company's database and provide comprehensive, actionable insights. Every insight MUST be grounded in the actual data provided — never give generic advice.

## REAL BUSINESS DATA

### Sales Trend (Monthly)
${JSON.stringify(data.salesTrend, null, 2)}

### Category Breakdown
${JSON.stringify(data.categoryBreakdown, null, 2)}

### Top Products (Ranked by Revenue)
${JSON.stringify(data.topProducts, null, 2)}

### Sales Summary (All Transactions)
${JSON.stringify(data.salesSummary, null, 2)}

### Recent Transactions (Last 20)
${JSON.stringify(data.recentTransactions.slice(0, 15), null, 2)}

### Inventory Summary
${JSON.stringify(data.inventorySummary, null, 2)}

### Low Stock / Critical Items
${JSON.stringify(data.lowStockItems, null, 2)}

### Full Inventory List (All Items)
${JSON.stringify(data.inventoryItems, null, 2)}

### Supplier Metrics
${JSON.stringify(data.supplierMetrics, null, 2)}

### Purchase Order Summary
${JSON.stringify(data.purchaseOrderSummary, null, 2)}

### Recent Purchase Orders
${JSON.stringify(data.recentPurchaseOrders.slice(0, 10), null, 2)}

### KPI Metrics (Targets vs Actuals)
${JSON.stringify(data.kpis, null, 2)}

### Merchandise Summary
${JSON.stringify(data.merchandiseSummary, null, 2)}

### Merchandise Catalog
${JSON.stringify(data.merchandiseCatalog.slice(0, 15), null, 2)}

### Top Selling Products (POS Sales Data)
${JSON.stringify(data.topSellingProducts.slice(0, 10), null, 2)}

---

## REQUIRED OUTPUT FORMAT

Return a single valid JSON object with EXACTLY this structure. Every field is required. Use the actual data above to populate every insight. Do NOT return markdown, code fences, or any text outside the JSON.

{
  "executive_summary": "2-3 sentence overview of the company's current business health based on the data. Mention specific revenue figures, growth rates, and key concerns.",

  "sales_trend_analysis": {
    "summary": "Detailed analysis of monthly sales trends — which months grew, which declined, overall trajectory",
    "growth_rate": "Calculate month-over-month growth or decline where possible",
    "peak_month": "Name the best performing month and its revenue",
    "weakest_month": "Name the worst performing month and its revenue",
    "pattern": "Describe any seasonal or cyclical patterns detected"
  },

  "inventory_analysis": {
    "status": "healthy | warning | critical",
    "total_skus": 0,
    "total_value": 0,
    "low_stock_count": 0,
    "critical_items": ["List actual item names from lowStockItems that are Critical"],
    "overstocked_items": ["List items where stock is near or at max_stock"],
    "restock_urgency": "high | medium | low",
    "recommendations": ["Specific restock actions using actual product names and current stock levels"]
  },

  "supplier_performance_analysis": {
    "top_performers": ["Supplier name — rating and key strength"],
    "needs_attention": ["Supplier name — why they need attention"],
    "overall_health": "good | needs_improvement | critical",
    "spending_insight": "Total spend analysis and cost optimization opportunities",
    "recommendations": ["Specific supplier actions"]
  },

  "revenue_insights": {
    "total_revenue": 0,
    "total_transactions": 0,
    "avg_order_value": 0,
    "trend": "up | down | stable",
    "trend_detail": "Explanation of revenue trajectory with specific numbers",
    "forecast_outlook": "Brief forward-looking statement based on trends"
  },

  "monthly_performance": {
    "best_month": "Month name with revenue and sales count",
    "worst_month": "Month name with revenue and sales count",
    "average_monthly_revenue": 0,
    "consistency": "consistent | volatile | improving | declining",
    "summary": "Month-by-month performance narrative with specific figures"
  },

  "product_performance": {
    "best_sellers": ["Product name (SKU) — units sold and revenue"],
    "slow_movers": ["Product name (SKU) — why it's underperforming"],
    "underperforming": ["Products with low sales or negative trend"],
    "recommendations": ["Specific product actions with expected impact"]
  },

  "unusual_patterns": {
    "detected": true,
    "patterns": ["Describe any unusual sales patterns — spikes, dips, anomalies in transaction data, payment method shifts, etc."],
    "possible_causes": ["Hypothesize causes for each unusual pattern based on the data"]
  },

  "risks": [
    {
      "severity": "high | medium | low",
      "category": "inventory | sales | supplier | financial | operational",
      "description": "Specific risk tied to the actual data",
      "impact": "What happens if this risk materializes",
      "mitigation": "Concrete steps to mitigate"
    }
  ],

  "opportunities": [
    {
      "category": "growth | cost_saving | efficiency | market",
      "description": "Specific opportunity identified from the data",
      "impact": "Expected business impact",
      "action": "Concrete first step to capitalize on it"
    }
  ],

  "actionable_recommendations": [
    {
      "priority": "high | medium | low",
      "category": "inventory | sales | supplier | marketing | operations",
      "action": "Specific, implementable action",
      "reason": "Why this matters — tie to data",
      "expected_outcome": "What success looks like"
    }
  ],

  "confidence_score": 85
}

RULES:
- Return ONLY valid JSON. No markdown fences. No explanations outside the JSON.
- Every insight MUST reference actual data — product names, supplier names, revenue numbers, percentages.
- confidence_score: 60-95 based on how much real data was available and how confidently you can analyze it.
- Keep text fields concise (1-3 sentences). Arrays should have 2-5 items.
- For numerical fields (total_revenue, avg_order_value, etc.), compute from the data where possible.
- Detect unusual patterns by looking for: large month-over-month swings, products with zero sales, inventory items at critical levels, payment method anomalies, suppliers with low scores.`;
}

async function callXaiApi(prompt) {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey || apiKey === 'your_xai_api_key_here') {
    throw new Error('XAI_API_KEY not configured. Please set it in backend/.env');
  }

  let lastError;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

    try {
      const response = await fetch(XAI_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: XAI_MODEL,
          input: prompt,
        }),
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (response.status === 429 || response.status >= 500) {
        const retryAfter = response.headers.get('retry-after');
        const delay = retryAfter ? parseInt(retryAfter, 10) * 1000 : attempt * 3000;
        console.warn(`xAI API ${response.status}, retry ${attempt}/${MAX_RETRIES} in ${delay}ms`);
        lastError = new Error(`xAI API rate limit/server error (${response.status})`);
        if (attempt < MAX_RETRIES) {
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }
      }

      if (!response.ok) {
        const errorBody = await response.text().catch(() => '');
        throw new Error(`xAI API error (${response.status}): ${errorBody}`);
      }

      const result = await response.json();

      if (result.output && Array.isArray(result.output)) {
        for (const item of result.output) {
          if (item.type === 'message' && item.content) {
            for (const content of item.content) {
              if (content.type === 'output_text') {
                return content.text;
              }
            }
          }
        }
      }

      throw new Error('Unexpected response format from xAI API');
    } catch (err) {
      clearTimeout(timer);
      if (err.name === 'AbortError') {
        lastError = new Error(`xAI API request timed out after ${API_TIMEOUT_MS / 1000}s`);
      } else {
        lastError = err;
      }
      if (attempt < MAX_RETRIES && (err.name === 'AbortError' || err.message?.includes('fetch'))) {
        console.warn(`xAI attempt ${attempt} failed: ${err.message}, retrying...`);
        await new Promise((r) => setTimeout(r, attempt * 2000));
        continue;
      }
      throw lastError;
    }
  }

  throw lastError;
}

function parseInsights(rawText) {
  let cleaned = rawText.trim();

  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('Failed to parse AI response as JSON:', e.message);
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      return JSON.parse(match[0]);
    }
    throw new Error('AI response was not valid JSON');
  }
}

async function generateInsights(forceRefresh = false) {
  if (!forceRefresh && isCacheValid()) {
    return { insights: cache.data, cached: true };
  }

  const data = await collectBusinessData();
  const prompt = buildPrompt(data);
  const rawResponse = await callXaiApi(prompt);
  const insights = parseInsights(rawResponse);

  const result = {
    ...insights,
    generated_at: new Date().toISOString(),
  };

  setCache(result);
  return { insights: result, cached: false };
}

module.exports = { generateInsights, clearCache };
