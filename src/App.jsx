import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { InventoryProvider } from './context/InventoryContext'
import AppShell from './components/AppShell'
import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import Locations from './pages/Locations'
import Transactions from './pages/Transactions'
import Alerts from './pages/Alerts'

function App() {
  return (
    <InventoryProvider>
      <AppShell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/alerts" element={<Alerts />} />
        </Routes>
      </AppShell>
    </InventoryProvider>
  )
}

export default App