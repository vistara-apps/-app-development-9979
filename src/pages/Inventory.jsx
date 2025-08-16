import React, { useState } from 'react'
import { useInventory } from '../context/InventoryContext'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import { Plus, Package } from 'lucide-react'

export default function Inventory() {
  const { state, dispatch } = useInventory()
  const { items, locations } = state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    current_quantity: '',
    reorder_threshold: '',
    unit_cost: '',
    location_id: '',
    warehouse_id: '1'
  })

  const columns = [
    { key: 'sku', title: 'SKU', sortable: true },
    { key: 'name', title: 'Name', sortable: true },
    { 
      key: 'current_quantity', 
      title: 'Quantity', 
      sortable: true,
      render: (value, row) => (
        <span className={value <= row.reorder_threshold ? 'text-red-600 font-semibold' : ''}>
          {value}
        </span>
      )
    },
    { key: 'reorder_threshold', title: 'Reorder Threshold', sortable: true },
    { 
      key: 'unit_cost', 
      title: 'Unit Cost', 
      sortable: true,
      render: (value) => `$${parseFloat(value).toFixed(2)}`
    },
    { 
      key: 'location_id', 
      title: 'Location',
      render: (value) => {
        const location = locations.find(loc => loc.location_id === value)
        return location ? location.name : 'Unknown'
      }
    }
  ]

  const handleEdit = (item) => {
    setEditingItem(item)
    setFormData(item)
    setIsModalOpen(true)
  }

  const handleDelete = (item) => {
    if (confirm('Are you sure you want to delete this item?')) {
      dispatch({ type: 'DELETE_ITEM', payload: item.item_id })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const itemData = {
      ...formData,
      current_quantity: parseInt(formData.current_quantity),
      reorder_threshold: parseInt(formData.reorder_threshold),
      unit_cost: parseFloat(formData.unit_cost)
    }

    if (editingItem) {
      dispatch({ type: 'UPDATE_ITEM', payload: { ...itemData, item_id: editingItem.item_id } })
    } else {
      dispatch({ type: 'ADD_ITEM', payload: itemData })
    }

    resetForm()
  }

  const resetForm = () => {
    setIsModalOpen(false)
    setEditingItem(null)
    setFormData({
      sku: '',
      name: '',
      description: '',
      current_quantity: '',
      reorder_threshold: '',
      unit_cost: '',
      location_id: '',
      warehouse_id: '1'
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-textPrimary">Inventory Management</h1>
          <p className="mt-2 text-textSecondary">Track and manage your warehouse inventory</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </button>
      </div>

      <DataTable
        columns={columns}
        data={items}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchable={true}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={editingItem ? 'Edit Item' : 'Add New Item'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-textPrimary">SKU</label>
            <input
              type="text"
              required
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              className="input w-full mt-1"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary">Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input w-full mt-1"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input w-full mt-1"
              rows={3}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-textPrimary">Quantity</label>
              <input
                type="number"
                required
                min="0"
                value={formData.current_quantity}
                onChange={(e) => setFormData({ ...formData, current_quantity: e.target.value })}
                className="input w-full mt-1"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-textPrimary">Reorder Threshold</label>
              <input
                type="number"
                required
                min="0"
                value={formData.reorder_threshold}
                onChange={(e) => setFormData({ ...formData, reorder_threshold: e.target.value })}
                className="input w-full mt-1"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-textPrimary">Unit Cost</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formData.unit_cost}
                onChange={(e) => setFormData({ ...formData, unit_cost: e.target.value })}
                className="input w-full mt-1"
              />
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
              {editingItem ? 'Update' : 'Add'} Item
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}