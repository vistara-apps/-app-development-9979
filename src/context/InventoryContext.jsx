import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { v4 as uuidv4 } from './utils/uuid'

const InventoryContext = createContext()

const initialState = {
  warehouses: [
    {
      warehouse_id: '1',
      user_id: '1',
      name: 'Main Warehouse',
      address: '123 Industrial Blvd, City, State 12345'
    }
  ],
  locations: [
    { location_id: '1', warehouse_id: '1', name: 'Zone A - Shelf 1', description: 'Electronics section' },
    { location_id: '2', warehouse_id: '1', name: 'Zone B - Bin 3', description: 'Small parts storage' },
    { location_id: '3', warehouse_id: '1', name: 'Zone C - Floor', description: 'Bulk items' }
  ],
  items: [
    {
      item_id: '1',
      warehouse_id: '1',
      location_id: '1',
      sku: 'ELEC-001',
      name: 'Wireless Mouse',
      description: 'Bluetooth wireless mouse',
      current_quantity: 25,
      reorder_threshold: 10,
      unit_cost: 15.99
    },
    {
      item_id: '2',
      warehouse_id: '1',
      location_id: '2',
      sku: 'PART-042',
      name: 'USB Cable',
      description: 'USB-C to USB-A cable',
      current_quantity: 5,
      reorder_threshold: 15,
      unit_cost: 8.50
    },
    {
      item_id: '3',
      warehouse_id: '1',
      location_id: '3',
      sku: 'BULK-101',
      name: 'Paper Boxes',
      description: 'Shipping boxes - Medium',
      current_quantity: 100,
      reorder_threshold: 20,
      unit_cost: 2.25
    }
  ],
  transactions: [
    {
      transaction_id: '1',
      item_id: '1',
      change_in_quantity: 25,
      transaction_type: 'in',
      timestamp: new Date().toISOString(),
      location_id: '1',
      notes: 'Initial stock'
    },
    {
      transaction_id: '2',
      item_id: '2',
      change_in_quantity: -10,
      transaction_type: 'out',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      location_id: '2',
      notes: 'Order fulfillment'
    }
  ],
  alerts: []
}

function inventoryReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM':
      return {
        ...state,
        items: [...state.items, { ...action.payload, item_id: uuidv4() }]
      }
    
    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map(item =>
          item.item_id === action.payload.item_id ? { ...item, ...action.payload } : item
        )
      }
    
    case 'DELETE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.item_id !== action.payload)
      }
    
    case 'ADD_LOCATION':
      return {
        ...state,
        locations: [...state.locations, { ...action.payload, location_id: uuidv4() }]
      }
    
    case 'UPDATE_LOCATION':
      return {
        ...state,
        locations: state.locations.map(location =>
          location.location_id === action.payload.location_id ? { ...location, ...action.payload } : location
        )
      }
    
    case 'DELETE_LOCATION':
      return {
        ...state,
        locations: state.locations.filter(location => location.location_id !== action.payload)
      }
    
    case 'ADD_TRANSACTION':
      const transaction = { ...action.payload, transaction_id: uuidv4(), timestamp: new Date().toISOString() }
      const updatedItems = state.items.map(item => {
        if (item.item_id === transaction.item_id) {
          return {
            ...item,
            current_quantity: item.current_quantity + transaction.change_in_quantity
          }
        }
        return item
      })
      
      return {
        ...state,
        items: updatedItems,
        transactions: [...state.transactions, transaction]
      }
    
    case 'SET_ALERTS':
      return {
        ...state,
        alerts: action.payload
      }
    
    default:
      return state
  }
}

export function InventoryProvider({ children }) {
  const [state, dispatch] = useReducer(inventoryReducer, initialState)

  // Check for low stock alerts
  useEffect(() => {
    const lowStockItems = state.items.filter(item => 
      item.current_quantity <= item.reorder_threshold
    )
    
    const alerts = lowStockItems.map(item => ({
      id: `low-stock-${item.item_id}`,
      type: 'warning',
      title: 'Low Stock Alert',
      message: `${item.name} (SKU: ${item.sku}) is running low. Current: ${item.current_quantity}, Threshold: ${item.reorder_threshold}`,
      item_id: item.item_id,
      timestamp: new Date().toISOString()
    }))
    
    dispatch({ type: 'SET_ALERTS', payload: alerts })
  }, [state.items])

  return (
    <InventoryContext.Provider value={{ state, dispatch }}>
      {children}
    </InventoryContext.Provider>
  )
}

export function useInventory() {
  const context = useContext(InventoryContext)
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider')
  }
  return context
}