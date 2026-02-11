import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Filter, SortAsc, SortDesc, Calendar, ShieldAlert } from "lucide-react"

interface FilterTabProps {
    onSortChange: (sort: 'newest' | 'oldest') => void;
    onFilterChange: (category: string) => void;
    onDateFilterChange: (date: string) => void;
    onPriorityFilterChange: (priority: string) => void;
    activeSort: string;
    activeDate: string;
    activeCategory: string;
    activePriority: string;
}

export function FilterTab({
    onSortChange,
    onFilterChange,
    onDateFilterChange,
    onPriorityFilterChange,
    activeSort,
    activeDate,
    activeCategory,
    activePriority
}: FilterTabProps) {
    return (
        <div className="w-full overflow-x-auto pb-1 custom-scrollbar lg:overflow-visible">
            <div className="flex items-center gap-2 p-2 bg-white/40 backdrop-blur-sm rounded-2xl border border-purple-100/50 shadow-sm w-fit transition-all hover:shadow-md min-w-max">
                {/* 1. Sort */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-9 px-3 gap-2 rounded-xl text-blue-700 hover:bg-blue-100 hover:text-blue-800 font-semibold whitespace-nowrap" aria-label={`Sort by ${activeSort}`}>
                            <SortDesc className="w-4 h-4" aria-hidden="true" />
                            <span>{activeSort === 'newest' ? 'Newest' : 'Oldest'}</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="rounded-xl border-blue-100 bg-white shadow-xl">
                        <DropdownMenuItem onClick={() => onSortChange('newest')} className="gap-2">
                            <SortDesc className="w-4 h-4" aria-hidden="true" /> Newest First
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onSortChange('oldest')} className="gap-2">
                            <SortAsc className="w-4 h-4" aria-hidden="true" /> Oldest First
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <div className="h-4 w-[1px] bg-purple-200" aria-hidden="true" />

                {/* 2. Date */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-9 px-3 gap-2 rounded-xl text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 font-semibold whitespace-nowrap" aria-label={`Filter by date: ${activeDate}`}>
                            <Calendar className="w-4 h-4" aria-hidden="true" />
                            <span>{activeDate === 'all' ? 'Date' : activeDate.charAt(0).toUpperCase() + activeDate.slice(1)}</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="rounded-xl border-emerald-100 bg-white shadow-xl">
                        <DropdownMenuItem onClick={() => onDateFilterChange('all')}>All Missions</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDateFilterChange('today')}>Today</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDateFilterChange('yesterday')}>Yesterday</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDateFilterChange('week')}>Last 7 Days</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <div className="h-4 w-[1px] bg-purple-200" aria-hidden="true" />

                {/* 3. Priority */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-9 px-3 gap-2 rounded-xl text-orange-700 hover:bg-orange-100 hover:text-orange-800 font-semibold whitespace-nowrap" aria-label={`Filter by priority: ${activePriority}`}>
                            <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                            <span>{activePriority === 'all' ? 'Priority' : activePriority}</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="rounded-xl border-orange-100 bg-white shadow-xl">
                        <DropdownMenuItem onClick={() => onPriorityFilterChange('all')}>All Priorities</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onPriorityFilterChange('HIGH')} className="text-red-600 font-bold">High</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onPriorityFilterChange('MEDIUM')} className="text-orange-600 font-bold">Medium</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onPriorityFilterChange('LOW')} className="text-blue-600 font-bold">Low</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <div className="h-4 w-[1px] bg-purple-200" aria-hidden="true" />

                {/* 4. Category/Filter */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-9 px-3 gap-2 rounded-xl text-purple-700 hover:bg-purple-100 hover:text-purple-800 font-semibold whitespace-nowrap" aria-label={`Filter by category: ${activeCategory}`}>
                            <Filter className="w-4 h-4" aria-hidden="true" />
                            <span>{activeCategory === 'all' ? 'Category' : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="rounded-xl border-purple-100 bg-white shadow-xl">
                        <DropdownMenuItem onClick={() => onFilterChange('all')}>All Categories</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onFilterChange('work')}>Work</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onFilterChange('personal')}>Personal</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}
