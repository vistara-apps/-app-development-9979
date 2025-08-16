import React, { useState } from 'react'
import { useInventory } from '../context/InventoryContext'
import DataTable from '../components/DataTable'
import Modal from '../components/Modal'
import { Plus, MapPin } from 'lucide-react'

export default function Locations() {
  const { state, dispatch } = useInventory()
  const { locations } = state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLocation, setEditingLocation] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    warehouse_id: '1'
  })

  const columns = [
    { key: 'name', title: 'Location Name', sortable: true },
    { key: 'description', title: 'Description', sortable: true },
    { 
      key: 'location_id', 
      title: 'Items Count',
      render: (value) => {
        const itemCount = state.items.filter(item => item.location_id === value).length
        return itemCount
      }
    }
  ]

  const handleEdit = (location) => {
    setEditingLocation(location)
    setFormData(location)
    setIsModalOpen(true)
  }

  const handleDelete = (location) => {
    const hasItems = state.items.some(item => item.location_id === location.location_id)
    if (hasItems) {
      alert('Cannot delete location that contains items. Please move or remove items first.')
      return
    }
    
    if (confirm('Are you sure you want to delete this location?')) {
      dispatch({ type: 'DELETE_LOCATION', payload: location.location_id })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (editingLocation) {
      dispatch({ 
        type: 'UPDATE_LOCATION', 
        payload: { ...formData, location_id: editingLocation.location_id } 
      })
    } else {
      dispatch({ type: 'ADD_LOCATION', payload: formData })
    }

    resetForm()
  }

  const resetForm = () => {
    setIsModalOpen(false)
    setEditingLocation(null)
    setFormData({
      name: '',
      description: '',
      warehouse_id: '1'
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-textPrimary">Location Management</h1>
          <p className="mt-2 text-textSecondary">Organize your warehouse locations and zones</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Location
        </button>
      </div>

      <DataTable
        columns={columns}
        data={locations}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchable={true}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={resetForm}
        title={editingLocation ? 'Edit Location' : 'Add New Location'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-textPrimary">Location Name</label>
            <input
              type="text"
              required
              placeholder="e.g., Zone A - Shelf 1, Bin B3"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input w-full mt-1"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-textPrimary">Description</label>
            <textarea
              placeholder="Description of the location or zone"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
              {editingLocation ? 'Update' : 'Add'} Location
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}