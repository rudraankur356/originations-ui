'use client';

import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getSortedRowModel,
    SortingState,
    useReactTable,
} from '@tanstack/react-table';

import { useMemo, useState } from 'react';

interface Vehicle {
    vin: string;
    vehicleType: string;
    make: string;
    model: string;
    modelYear: string;
    trim: string;
    msrp: number;
    image: string;
    monthlyPay: number;
    totalPay: number;
    rate: number;
}

interface Props {
    vehicles: Vehicle[];
    loadMore: () => void;
}

export default function VehicleTable({
    vehicles,
    loadMore,
}: Props) {
    const [sorting, setSorting] = useState<SortingState>([
        {
            id: 'monthlyPay',
            desc: false,
        },
    ]);

    const [globalFilter, setGlobalFilter] = useState('');

    const fallbackImages = [
        'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1489824904134-891ab64532f1?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1502161254066-6c74afbf07aa?auto=format&fit=crop&w=1200&q=80',
    ];

    const columns = useMemo<ColumnDef<Vehicle>[]>(
        () => [
            {
                accessorKey: 'image',
                header: 'Vehicle',
                enableSorting: false,
                cell: ({ row }) => {
                    const fallbackImage =
                        fallbackImages[row.index % fallbackImages.length];

                    return (
                        <div className="flex items-center gap-4 min-w-[320px]">
                            <img
                                src={row.original.image || fallbackImage}
                                alt={`${row.original.make} ${row.original.model}`}
                                onError={(e) => {
                                    e.currentTarget.src = fallbackImage;
                                }}
                                className="
                                h-20
                                w-32
                                rounded-xl
                                object-cover
                                border
                                border-slate-200
                                shadow-sm
                                "
                            />

                            <div>
                                <h3 className="font-semibold text-slate-900 text-base">
                                    {row.original.make} {row.original.model}
                                </h3>

                                <p className="text-sm text-slate-500">
                                    {row.original.modelYear} • {row.original.trim}
                                </p>

                                <p className="text-xs text-slate-400 mt-1">
                                    VIN: {row.original.vin}
                                </p>
                            </div>
                        </div>
                    );
                },
            },

            {
                accessorKey: 'vehicleType',
                header: 'Type',
            },



            {
                accessorKey: 'msrp',
                header: 'MSRP',
                cell: ({ getValue }) => (
                    <span className="font-bold text-slate-900">
                        $
                        {Number(getValue()).toLocaleString()}
                    </span>
                ),
            },

            {
                accessorKey: 'monthlyPay',
                header: 'Monthly Payment',
                cell: ({ getValue }) => (
                    <span
                        className="
              inline-flex
              items-center
              rounded-full
              bg-emerald-50
              text-emerald-700
              px-3
              py-1
              text-sm
              font-bold
            "
                    >
                        $
                        {Number(getValue()).toLocaleString()}
                        /mo
                    </span>
                ),
            },

            {
                accessorKey: 'totalPay',
                header: 'Total Cost',
                cell: ({ getValue }) => (
                    <span className="font-medium text-slate-700">
                        $
                        {Number(getValue()).toLocaleString()}
                    </span>
                ),
            },

            {
                accessorKey: 'rate',
                header: 'APR',
                cell: ({ row }) => (
                    <span
                        className="
              inline-flex
              items-center
              rounded-full
              bg-blue-50
              text-blue-700
              px-3
              py-1
              text-sm
              font-semibold
            "
                    >
                        {row.original.rate}%
                    </span>
                ),
            },
        ],
        []
    );

    const table = useReactTable({
        data: vehicles,
        columns,
        state: {
            sorting,
            globalFilter,
        },
        onSortingChange: setSorting,
        onGlobalFilterChange: setGlobalFilter,

        globalFilterFn: (row, _, filterValue) => {
            const search = String(filterValue).toLowerCase();

            return (
                row.original.make.toLowerCase().includes(search) ||
                row.original.model.toLowerCase().includes(search) ||
                row.original.vin.toLowerCase().includes(search) ||
                row.original.modelYear.toLowerCase().includes(search) ||
                row.original.vehicleType.toLowerCase().includes(search)
            );
        },

        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
    });

    const rows = table.getRowModel().rows;

    return (
        <div
            className="border border-slate-200 shadow-lg"
        >
            {/* Search Section */}
            <div className="p-6 bg-slate-50 border-b border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <input
                        value={globalFilter}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        placeholder="Search by VIN, Make, Model, Year..."
                        className="
                        w-full
                        md:w-96
                        rounded-xl
                        border
                        border-slate-300
                        bg-white
                        px-2
                        py-2
                        focus:border-red-500
                        focus:ring-2
                        focus:ring-red-200
                        outline-none
                        "
                    />

                    <div className="text-sm text-slate-500">
                        Showing {rows.length} vehicle(s)
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="max-h-[700px] overflow-auto">
                <table className="w-full">
                    <thead className="sticky top-0 bg-gray-100 z-20">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <th
                                        key={header.id}
                                        onClick={header.column.getToggleSortingHandler()}
                                        className="
                                        px-6
                                        py-5
                                        text-left
                                        text-xs
                                        uppercase
                                        tracking-wider
                                        font-semibold
                                        text-black-300
                                        cursor-pointer
                                        select-none
                                        whitespace-nowrap
                                        "
                                    >
                                        <div className="flex items-center gap-2">
                                            {flexRender(
                                                header.column.columnDef.header,
                                                header.getContext()
                                            )}

                                            <span className="text-slate-500">
                                                {{
                                                    asc: '↑',
                                                    desc: '↓',
                                                }[
                                                    header.column.getIsSorted() as string
                                                ] ?? '↕'}
                                            </span>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>

                    <tbody>
                        {rows.map((row) => (
                            <tr
                                key={row.id}
                                className="
                                border-b
                                border-slate-100
                                hover:bg-gradient-to-r
                                hover:from-red-50
                                hover:to-slate-50
                                hover:shadow-md
                                transition-all
                                duration-300
                                "
                            >
                                {row.getVisibleCells().map((cell) => (
                                    <td
                                        key={cell.id}
                                        className="
                                            px-6
                                            py-5
                                            text-sm
                                            text-slate-700
                                            whitespace-nowrap
                                            "
                                    >
                                        {flexRender(
                                            cell.column.columnDef.cell,
                                            cell.getContext()
                                        )}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {rows.length === 0 && (
                <div className="py-20 text-center">
                    <h3 className="text-lg font-semibold text-slate-700">
                        No Vehicles Found
                    </h3>

                    <p className="text-slate-500 mt-2">
                        Try adjusting your search criteria.
                    </p>
                </div>
            )}

            {
                rows.length > 0 &&
                <div className="flex justify-center py-8 bg-white">
                    <button
                        onClick={loadMore}
                        className="
          group
          relative
          inline-flex
          items-center
          gap-3
          rounded-2xl
          bg-gradient-to-r
          from-slate-900
          via-slate-800
          to-slate-900
          px-8
          py-4
          text-white
          font-semibold
          shadow-lg
          hover:shadow-2xl
          hover:-translate-y-0.5
          transition-all
          duration-300
        "
                    >
                        <span>Load More Vehicles</span>

                        <svg
                            className="w-5 h-5 transition-transform group-hover:translate-y-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                            />
                        </svg>
                    </button>
                </div>

            }
        </div>
    );
}