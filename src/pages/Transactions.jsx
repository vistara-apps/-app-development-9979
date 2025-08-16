import React, { useState } from 'react'
import { useInventory } from '../context/InventoryContext'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import { Plus, ArrowUpDown } from 'lucide-react'
import { format } from 'date-fns'

export default function Transactions() {
  const { state, dispatch } = useInventory()
  const { transactions, items, locations } = state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    item_id: '',
    change_in_quantity: '',
    transaction_type: 'in',
    location_id: '',
    notes: ''
  })

  const columns = [
    { 
      key: 'timestamp', 
      title: 'Date/Time', 
      sortable: true,
      render: (value) => format(new Date(value), 'MMM dd, yyyy HH:mm')
    },
    { 
      key: 'item_id', 
      title: 'Item',
      render: (value) => {
        const item = items.find(item => item.item_id === value)
        return item ? `${item.name} (${item.sku})` : 'Unknown Item'
      }
    },
    { 
      key: 'transaction_type', 
      title: 'Type',
      render: (value) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'in' ? 'bg-green-100 text-green-800' :
          value === 'out' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          {value.toUpperCase()}
        </span>
      )
    },
    { 
      key: 'change_in_quantity', 
      title: 'Quantity Change',
      render: (value) => (
        <span className={value > 0 ? 'text-green-600' : 'text-red-600'}>
          {value > 0 ? '+' : ''}{value}
        </span>
      )
    },
    { 
      key: 'location_id', 
      title: 'Location',
      render: (value) => {
        const location = locations.find(loc => loc.location_id === value)
        return location ? location.name : 'Unknown'
      }
    },
    { key: 'notes', title: 'Notes' }
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const transactionData = {
      ...formData,
      change_in_quantity: formData.transaction_type === 'out' 
        ? -Math.abs(parseInt(formData.change_in_quantity))
        : parseInt(formData.change_in_quantity)
    }

    dispatch({ type: 'ADD_TRANSACTION', payload: transactionData })
    resetForm()
  }

  const resetForm = () => {
    setIsModalOpen(false)
    setFormData({
      item_id: '',
      change_in_quantity: '',
      transaction_type: 'in',
      location_id: '',
      notes: ''
    })
  }

  // Sort transactions by most recent first
  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-textPrimary">Transaction History</h1>
          <p className="mt-2 text-textSecondary">Track all inventory movements and changes</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Transaction
        </button>
      </div>

      <DataTable
        columns={columns}
        data={sortedTransactions}
        showActions={false}
        searchable={true}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title="Add New Transaction"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-textPrimary">Item</label>
            <select
              required
              value={formData.item_id}
              onChange={(e) => {
                const selectedItem = items.find(item => item.item_id === e.target.value)
                setFormData({ 
                  ...formData, 
                  item_id: e.target.value,
                  location_id: selectedItem?.location_id || ''
                })
              }}
              className="input w-full mt-1"
            >
              <option value="">Select an item</option>
              {items.map((item) => (
                <option key={item.item_id} value={item.item_id}>
                  {item.name} ({item.sku}) - Current: {item.current_quantity}
                </option>
              ))}
            </select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-textPrimary">Transaction Type</label>
              <select
                value={formData.transaction_type}
                onChange={(e) => setFormData({ ...formData, transaction_type: e.target.value })}
                className="input w-full mt-1"
              >
                <option value="in">Stock In</option>
                <option value="out">Stock Out</option>
                <option value="adjust">Adjustment</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-textPrimary">Quantity</label>
              <input
                type="number"
                required
                min="1"
                placeholder="Enter quantity"
                value={formData.change_in_quantity}
                onChange={(e) => setFormData({ ...formData, change_in_quantity: e.target.value })}
                className="input w-full mt-1"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary">Location</label>
            <select
              required
              value={formData.location_id}
              onChange={(e) => setFormData({ ...formData, location_id: e.target.value })}
              className="input w-full mt-1"
            >
              <option value="">Select a location</option>
              {locations.map((location) => (
                <option key={location.location_id} value={location.location_id}>
                  {location.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary">Notes</label>
            <textarea
              placeholder="Optional notes about this transaction"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input w-full mt-1"
              rows={3}
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={resetForm}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              Add Transaction
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}