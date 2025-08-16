import React from 'react'
import { useInventory } from '../context/InventoryContext'
import StatCard from '../components/StatCard'
import { Package, AlertTriangle, DollarSign, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const { state } = useInventory()
  const { items, alerts } = state

  // Calculate dashboard metrics
  const totalItems = items.reduce((sum, item) => sum + item.current_quantity, 0)
  const lowStockItems = alerts.filter(alert => alert.type === 'warning').length
  const totalValue = items.reduce((sum, item) => sum + (item.current_quantity * item.unit_cost), 0)
  const uniqueSkus = items.length

  // Prepare chart data
  const chartData = items.map(item => ({
    name: item.sku,
    quantity: item.current_quantity,
    threshold: item.reorder_threshold
  }))

  // Recent transactions data
  const recentTransactions = state.transactions
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-textPrimary">Dashboard</h1>
        <p className="mt-2 text-textSecondary">Real-time overview of your warehouse inventory</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Items"
          value={totalItems.toLocaleString()}
          icon={Package}
          variant="default"
        />
        <StatCard
          title="Low Stock Alerts"
          value={lowStockItems}
          icon={AlertTriangle}
          variant={lowStockItems > 0 ? "warning" : "default"}
        />
        <StatCard
          title="Total Inventory Value"
          value={`$${totalValue.toFixed(2)}`}
          icon={DollarSign}
          variant="success"
        />
        <StatCard
          title="Unique SKUs"
          value={uniqueSkus}
          icon={TrendingUp}
          variant="default"
        />
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inventory Levels Chart */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-textPrimary mb-4">Current Stock Levels</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="quantity" fill="hsl(220, 80%, 50%)" />
              <Bar dataKey="threshold" fill="hsl(170, 70%, 45%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Transactions */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-textPrimary mb-4">Recent Transactions</h3>
          <div className="space-y-3">
            {recentTransactions.map((transaction) => {
              const item = items.find(i => i.item_id === transaction.item_id)
              return (
                <div key={transaction.transaction_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div>
                    <p className="font-medium text-textPrimary">{item?.name || 'Unknown Item'}</p>
                    <p className="text-sm text-textSecondary">{transaction.notes}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${
                      transaction.change_in_quantity > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.change_in_quantity > 0 ? '+' : ''}{transaction.change_in_quantity}
                    </p>
                    <p className="text-sm text-textSecondary">
                      {new Date(transaction.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}