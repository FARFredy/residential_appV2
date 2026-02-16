import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'

export default function Sidebar({ items, isOpen, onToggle }) {
    const location = useLocation()

    const isActive = (path) => location.pathname.includes(path)

    return (
        <aside className={`bg-gray-900 text-white transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'} min-h-screen fixed left-0 top-0 pt-20 z-50`}>
            <button
                onClick={onToggle}
                className="absolute top-4 right-4 p-2 hover:bg-gray-800 rounded"
            >
                {isOpen ? '✕' : '☰'}
            </button>

            <nav className="p-4 space-y-2">
                {items.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-4 px-4 py-3 rounded transition ${isActive(item.path)
                            ? 'bg-blue-600 text-white'
                            : 'text-gray-300 hover:bg-gray-800'
                            }`}
                    >
                        <span className="text-xl">{item.icon}</span>
                        {isOpen && <span className="font-semibold">{item.label}</span>}
                    </Link>
                ))}
            </nav>
        </aside>
    )
}