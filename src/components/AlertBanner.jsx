import React from 'react'
import { AlertTriangle, Info, CheckCircle, XCircle, X } from 'lucide-react'

const alertTypes = {
  info: {
    icon: Info,
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-800',
    iconColor: 'text-blue-600'
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-800',
    iconColor: 'text-yellow-600'
  },
  error: {
    icon: XCircle,
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    iconColor: 'text-red-600'
  },
  success: {
    icon: CheckCircle,
    bg: 'bg-green-50',
    border: 'border-green-200',
    text: 'text-green-800',
    iconColor: 'text-green-600'
  }
}

export default function AlertBanner({ type = 'info', title, message, onDismiss }) {
  const config = alertTypes[type]
  const Icon = config.icon

  return (
    <div className={`rounded-md ${config.bg} ${config.border} border p-4`}>
      <div className="flex">
        <div className="flex-shrink-0">
          <Icon className={`h-5 w-5 ${config.iconColor}`} />
        </div>
        <div className="ml-3 flex-1">
          <h3 className={`text-sm font-medium ${config.text}`}>
            {title}
          </h3>
          {message && (
            <div className={`mt-2 text-sm ${config.text}`}>
              <p>{message}</p>
            </div>
          )}
        </div>
        {onDismiss && (
          <div className="ml-auto pl-3">
            <div className="-mx-1.5 -my-1.5">
              <button
                type="button"
                className={`inline-flex rounded-md ${config.bg} p-1.5 ${config.text} hover:${config.bg} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-${config.bg} focus:ring-${config.iconColor.split('-')[1]}-600`}
                onClick={onDismiss}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}