/**
 * Componente Reutilizable para Estados de Carga (Skeletons)
 * Proporciona una experiencia visual "premium" mientras se cargan los datos.
 */
export default function SkeletonLoader({ type = 'card', count = 1 }) {
    const items = Array.from({ length: count })

    const CardSkeleton = () => (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 animate-pulse">
            <div className="flex justify-between items-start mb-4">
                <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
            </div>
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-4 bg-gray-100 rounded w-1/4"></div>
        </div>
    )

    const TableSkeleton = () => (
        <div className="bg-white rounded-lg shadow overflow-hidden animate-pulse">
            <div className="bg-gray-100 h-12 border-b"></div>
            {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex gap-4 p-4 border-b">
                    <div className="h-4 bg-gray-100 rounded flex-1"></div>
                    <div className="h-4 bg-gray-100 rounded flex-1"></div>
                    <div className="h-4 bg-gray-100 rounded w-20"></div>
                </div>
            ))}
        </div>
    )

    const ListSkeleton = () => (
        <div className="space-y-4 animate-pulse">
            {items.map((_, i) => (
                <div key={i} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex gap-4 items-center">
                    <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                        <div className="h-3 bg-gray-100 rounded w-3/4"></div>
                    </div>
                </div>
            ))}
        </div>
    )

    if (type === 'table') return <TableSkeleton />
    if (type === 'list') return <ListSkeleton />

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {items.map((_, i) => <CardSkeleton key={i} />)}
        </div>
    )
}
