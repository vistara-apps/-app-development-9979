import React from 'react'

export default function StatCard({ title, value, icon: Icon, variant = 'default' }) {
  const variantStyles = {
    default: 'bg-surface border-gray-200',
    warning: 'bg-yellow-50 border-yellow-200',
    error: 'bg-red-50 border-red-200',
    success: 'bg-green-50 border-green-200'
  }

  const iconStyles = {
    default: 'text-primary',
    warning: 'text-yellow-600',
    error: 'text-red-600',
    success: 'text-green-600'
  }

  return (
    <div className={`card p-6 ${variantStyles[variant]}`}>
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <Icon className={`h-8 w-8 ${iconStyles[variant]}`} />
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-textSecondary truncate">{title}</dt>
            <dd className="text-2xl font-semibold text-textPrimary">{value}</dd>
          </dl>
        </div>
      </div>
    </div>
  )
}