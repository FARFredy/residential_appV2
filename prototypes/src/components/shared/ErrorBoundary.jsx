import React from 'react'

/**
 * Componente Reutilizable ErrorBoundary
 * Captura errores en el árbol de componentes hijo y muestra una UI de respaldo "premium".
 */
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false, error: null }
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error }
    }

    componentDidCatch(error, errorInfo) {
        console.error("Error caught by boundary:", error, errorInfo)
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white rounded-2xl shadow-sm border border-red-100 text-center animate-in fade-in zoom-in duration-300">
                    <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center text-4xl mb-6">
                        ⚠️
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Algo salió mal</h2>
                    <p className="text-gray-600 mb-6 max-w-md">
                        Lo sentimos, hubo un error inesperado al cargar esta sección. No te preocupes, el resto de la aplicación sigue funcionando.
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl font-bold transition shadow-md"
                    >
                        🔄 Reintentar / Recargar
                    </button>
                    {process.env.NODE_ENV === 'development' && (
                        <details className="mt-8 text-left bg-gray-50 p-4 rounded-lg border w-full max-w-2xl overflow-auto">
                            <summary className="cursor-pointer text-xs text-red-500 font-mono">Ver detalles técnicos</summary>
                            <pre className="mt-2 text-[10px] text-gray-700 font-mono">
                                {this.state.error?.toString()}
                            </pre>
                        </details>
                    )}
                </div>
            )
        }

        return this.props.children
    }
}

export default ErrorBoundary
