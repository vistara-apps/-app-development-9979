import React, { useState } from 'react'
import { useInventory } from '../context/InventoryContext'
import AlertBanner from '../components/AlertBanner'
import DataTable from '../components/DataTable'
import { AlertTriangle, Package, TrendingUp } from 'lucide-react'
import { OpenAI } from 'openai'

export default function Alerts() {
  const { state } = useInventory()
  const { alerts, items } = state
  const [aiSuggestions, setAiSuggestions] = useState({})
  const [loadingAI, setLoadingAI] = useState({})

  // Get AI-powered reorder suggestions
  const getAISuggestion = async (itemId) => {
    if (loadingAI[itemId]) return
    
    setLoadingAI(prev => ({ ...prev, [itemId]: true }))
    
    try {
      const openai = new OpenAI({
        apiKey: import.meta.env.VITE_OPENAI_API_KEY || 'demo-key',
        baseURL: "https://openrouter.ai/api/v1",
        dangerouslyAllowBrowser: true,
      })

      const item = items.find(i => i.item_id === itemId)
      if (!item) return

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [
          {
            role: "system",
            content: "You are an inventory management AI assistant. Provide practical reorder quantity suggestions based on item data. Keep responses concise and actionable."
          },
          {
            role: "user",
            content: `Item: ${item.name} (SKU: ${item.sku})
Current Stock: ${item.current_quantity}
Reorder Threshold: ${item.reorder_threshold}
Unit Cost: $${item.unit_cost}

This item has fallen below the reorder threshold. Please suggest:
1. Recommended reorder quantity
2. Brief reasoning
3. Any optimization tips

Keep the response under 100 words.`
          }
        ],
        max_tokens: 150,
        temperature: 0.7
      })

      const suggestion = response.choices[0]?.message?.content || "Unable to generate suggestion"
      setAiSuggestions(prev => ({ ...prev, [itemId]: suggestion }))
    } catch (error) {
      console.error('AI suggestion error:', error)
      setAiSuggestions(prev => ({ 
        ...prev, 
        [itemId]: "AI suggestions temporarily unavailable. Consider ordering 2-3 times your reorder threshold based on typical usage patterns." 
      }))
    } finally {
      setLoadingAI(prev => ({ ...prev, [itemId]: false }))
    }
  }

  // Prepare low stock items data
  const lowStockItems = items
    .filter(item => item.current_quantity <= item.reorder_threshold)
    .map(item => ({
      ...item,
      shortage: item.reorder_threshold - item.current_quantity,
      suggested_order: Math.max(item.reorder_threshold * 2, 10) // Simple suggestion
    }))

  const columns = [
    { key: 'sku', title: 'SKU', sortable: true },
    { key: 'name', title: 'Item Name', sortable: true },
    { 
      key: 'current_quantity', 
      title: 'Current Stock',
      render: (value) => <span className="text-red-600 font-semibold">{value}</span>
    },
    { key: 'reorder_threshold', title: 'Threshold', sortable: true },
    { 
      key: 'shortage', 
      title: 'Shortage',
      render: (value) => <span className="text-red-600">-{Math.max(0, value)}</span>
    },
    { 
      key: 'suggested_order', 
      title: 'Suggested Order',
      render: (value) => <span className="text-green-600 font-semibold">{value}</span>
    },
    {
      key: 'item_id',
      title: 'AI Suggestion',
      render: (value, row) => (
        <div className="space-y-2">
          {!aiSuggestions[value] ? (
            <button
              onClick={() => getAISuggestion(value)}
              disabled={loadingAI[value]}
              className="btn-primary text-xs py-1 px-2"
            >
              {loadingAI[value] ? 'Loading...' : 'Get AI Suggestion'}
            </button>
          ) : (
            <div className="text-xs bg-blue-50 p-2 rounded border">
              {aiSuggestions[value]}
            </div>
          )}
        </div>
      )
    }
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-textPrimary">Alerts & Notifications</h1>
        <p className="mt-2 text-textSecondary">Monitor low stock levels and receive AI-powered reorder suggestions</p>
      </div>

      {/* Alert Summary */}
      {alerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-textPrimary">Active Alerts</h2>
          {alerts.map((alert) => (
            <AlertBanner
              key={alert.id}
              type={alert.type}
              title={alert.title}
              message={alert.message}
            />
          ))}
        </div>
      )}

      {/* Low Stock Items Table */}
      {lowStockItems.length > 0 ? (
        <div>
          <h2 className="text-xl font-semibold text-textPrimary mb-4">Items Requiring Reorder</h2>
          <DataTable
            columns={columns}
            data={lowStockItems}
            showActions={false}
            searchable={true}
          />
        </div>
      ) : (
        <div className="card p-8 text-center">
          <Package className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-textPrimary">All Stock Levels Healthy</h3>
          <p className="text-textSecondary">No items are currently below their reorder thresholds.</p>
        </div>
      )}

      {/* AI Features Info */}
      <div className="card p-6 bg-blue-50 border-blue-200">
        <div className="flex items-center mb-3">
          <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
          <h3 className="font-semibold text-blue-900">AI-Powered Suggestions</h3>
        </div>
        <p className="text-blue-800 text-sm">
          Click "Get AI Suggestion" for any low-stock item to receive intelligent reorder recommendations 
          based on your inventory patterns, costs, and industry best practices.
        </p>
        {!import.meta.env.VITE_OPENAI_API_KEY && (
          <p className="text-blue-700 text-xs mt-2 italic">
            Note: Add your OpenAI API key to .env file (VITE_OPENAI_API_KEY) for full AI functionality.
          </p>
        )}
      </div>
    </div>
  )
}