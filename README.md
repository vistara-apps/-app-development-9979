# Stock Sync AI

Real-time warehouse inventory management optimized by AI.

## Features

- **Real-time Stock Tracking**: Instant visibility into current inventory levels across all locations
- **Location Management**: Organize inventory by specific bins, shelves, or zones  
- **Low Stock Alerts**: Automated notifications when stock drops below thresholds
- **AI-Powered Reordering**: Intelligent reorder quantity suggestions using OpenAI
- **Transaction History**: Complete audit trail of all inventory movements
- **Dashboard Analytics**: Visual insights into inventory levels and trends

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. (Optional) Configure AI features:
```bash
cp .env.example .env
# Add your OpenAI API key to .env
```

3. Start the development server:
```bash
npm run dev
```

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS with custom design system
- **Charts**: Recharts
- **Icons**: Lucide React
- **AI**: OpenAI API (via OpenRouter)

## Usage

### Adding Inventory Items
1. Navigate to "Inventory" section
2. Click "Add Item" 
3. Fill in SKU, name, quantity, reorder threshold, and location
4. Items with low stock will automatically generate alerts

### Managing Locations
1. Go to "Locations" section
2. Create zones, bins, shelves, or other organizational units
3. Assign inventory items to specific locations for easy tracking

### Recording Transactions
1. Visit "Transactions" section
2. Record stock movements (in/out/adjustments)
3. Inventory levels update automatically

### Monitoring Alerts
1. Check "Alerts" section for low stock notifications
2. Use AI-powered suggestions for optimal reorder quantities
3. Track which items need immediate attention

## Architecture

The application uses a context-based state management system with the following data model:

- **Items**: Core inventory items with SKU, quantities, costs
- **Locations**: Warehouse zones and storage areas
- **Transactions**: All inventory movements and changes
- **Alerts**: System-generated notifications for low stock

## Production Considerations

- Replace demo data with real database (Supabase recommended)
- Implement user authentication and multi-warehouse support
- Add barcode scanning integration
- Set up automated email/SMS alerts
- Integrate with existing ERP/WMS systems

## License

MIT License - See LICENSE file for details