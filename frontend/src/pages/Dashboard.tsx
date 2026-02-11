import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { useTaskStore } from "@/store/useTaskStore"
import { useEffect, useState } from "react"
import { TaskCard } from "@/components/tasks/TaskCard"
import { CreateTaskDialog } from "@/components/tasks/CreateTaskDialog"
import { AnalyticsSidebar } from "@/components/dashboard/AnalyticsSidebar"
import { FilterTab } from "@/components/dashboard/FilterTab"
import { Badge } from "@/components/ui/badge"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Search, Loader2, LogOut, User as UserIcon, BarChart3, ShieldAlert, Sparkles, CheckCircle, ChevronDown, Home, Clock } from "lucide-react"
import { AnalyticsSummary } from "@/components/dashboard/AnalyticsSummary"

export function Dashboard() {
    const { user, logout, isAuthenticated } = useAuth()
    const {
        tasks, isLoading, fetchTasks,
        analytics,
        searchQuery, setSearchQuery,
        sortBy, setSortBy,
        dateFilter, setDateFilter,
        categoryFilter, setCategoryFilter,
        priorityFilter, setPriorityFilter
    } = useTaskStore()

    const [currentPage, setCurrentPage] = useState(1)
    const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set())
    const itemsPerPage = 10

    useEffect(() => {
        fetchTasks(isAuthenticated)
    }, [isAuthenticated, fetchTasks])

    const toggleTaskExpansion = (taskId: string) => {
        setExpandedTasks(prev => {
            const next = new Set(prev)
            if (next.has(taskId)) next.delete(taskId)
            else next.add(taskId)
            return next
        })
    }

    const formatStartedAt = (task: any) => {
        if (!task.timeEntries || task.timeEntries.length === 0) {
            return new Date(task.createdAt).toLocaleString(undefined, {
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            })
        }
        const earliestEntry = [...task.timeEntries].sort((a, b) =>
            new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        )[0]
        return new Date(earliestEntry.startTime).toLocaleString(undefined, {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        })
    }

    const filteredTasks = tasks.filter(task => {
        // 1. Search Query (Title or Description)
        if (searchQuery) {
            const searchLower = searchQuery.toLowerCase();
            const matchesSearch =
                task.title.toLowerCase().includes(searchLower) ||
                (task.description && task.description.toLowerCase().includes(searchLower));
            if (!matchesSearch) return false;
        }

        // 2. Date Filter
        if (dateFilter !== 'all') {
            const taskDate = new Date(task.createdAt);
            const now = new Date();
            if (dateFilter === 'today' && taskDate.toDateString() !== now.toDateString()) return false;
            if (dateFilter === 'yesterday') {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                if (taskDate.toDateString() !== yesterday.toDateString()) return false;
            }
            if (dateFilter === 'week') {
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                if (taskDate < weekAgo) return false;
            }
        }

        // 3. Category Filter
        if (categoryFilter !== 'all') {
            const searchStr = `${task.title} ${task.description || ''}`.toLowerCase();
            if (!searchStr.includes(categoryFilter.toLowerCase())) return false;
        }

        // 4. Priority Filter
        if (priorityFilter !== 'all') {
            if (task.priority !== priorityFilter) return false;
        }

        return true;
    });

    const sortedTasks = [...filteredTasks].sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime()
        const dateB = new Date(b.createdAt).getTime()
        return sortBy === 'newest' ? dateB - dateA : dateA - dateB
    })

    const activeTasks = sortedTasks.filter(t => t.status !== 'COMPLETED')
    const completedTasks = sortedTasks.filter(t => t.status === 'COMPLETED')

    // Pagination logic
    const totalPages = Math.ceil(activeTasks.length / itemsPerPage)
    const paginatedTasks = activeTasks.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <a href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity" aria-label="Anka Tasklist Home">
                        <div className="h-9 w-9 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-xl shadow-lg shadow-purple-200 flex items-center justify-center" aria-hidden="true">
                            <Home className="w-5 h-5 text-white" />
                        </div>
                        <h1 className="text-xl font-black bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent tracking-tight">
                            ANKA
                        </h1>
                    </a>

                    <div className="flex items-center gap-4">
                        {user ? (
                            <div className="flex items-center gap-3">
                                {activeTasks.length > 0 && (
                                    <div className="hidden sm:block">
                                        <CreateTaskDialog onSuccess={() => fetchTasks(isAuthenticated)} />
                                    </div>
                                )}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="flex items-center gap-2 py-1.5 px-3 bg-purple-50 rounded-full border border-purple-100 hover:bg-purple-100 transition-all outline-none">
                                            <div className="h-6 w-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-[10px] font-bold">
                                                {user.name?.[0]?.toUpperCase() || <UserIcon className="h-3 w-3" />}
                                            </div>
                                            <span className="text-sm font-bold text-purple-900 hidden sm:inline">
                                                {user.name || user.email.split('@')[0]}
                                            </span>
                                            <ChevronDown className="w-4 h-4 text-purple-400" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2 shadow-2xl border-purple-100 mt-2 bg-white">
                                        <DropdownMenuLabel className="font-black text-[10px] uppercase tracking-widest text-muted-foreground px-3 py-2">Account</DropdownMenuLabel>
                                        <DropdownMenuItem className="rounded-xl px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition-colors cursor-pointer gap-2">
                                            <UserIcon className="w-4 h-4" /> Profile
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator className="bg-purple-50" />
                                        <DropdownMenuItem
                                            onClick={logout}
                                            className="rounded-xl px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer gap-2"
                                        >
                                            <LogOut className="w-4 h-4" /> Sign Out
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        ) : (
                            <Button
                                variant="default"
                                onClick={() => window.location.href = '/auth'}
                                className="bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-100 px-6 rounded-xl font-bold transition-all active:scale-95"
                            >
                                Get Started
                            </Button>
                        )}
                    </div>
                </div>
            </header>

            {/* Guest Warning Banner */}
            {!isAuthenticated && (
                <div className="bg-amber-50 border-b border-amber-100 py-3 animate-in slide-in-from-top duration-500">
                    <div className="container mx-auto px-4 flex items-center justify-center gap-3 text-amber-800 text-sm font-medium">
                        <ShieldAlert className="w-4 h-4 animate-pulse" />
                        <span>
                            <strong>Session Volatile</strong>: Tasks exist in-memory and will be lost on refresh.
                            <button onClick={() => window.location.href = '/auth'} className="ml-2 underline hover:text-amber-900">Sign in</button> to sync to the cloud.
                        </span>
                    </div>
                </div>
            )}

            <main className="container mx-auto p-4 max-w-full pt-8">
                <div className="space-y-8 max-w-[1600px] mx-auto">
                    {/* 1. Filtering & Search Header (Full Width) */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white/20 p-2 rounded-[24px] backdrop-blur-sm border border-white/40">
                        <div className="relative flex-1 max-w-md group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400 group-focus-within:text-purple-600 transition-colors" aria-hidden="true" />
                            <input
                                type="text"
                                placeholder="Search missions..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                aria-label="Search missions"
                                className="w-full h-12 pl-12 pr-4 bg-white/60 backdrop-blur-md rounded-[20px] border border-purple-100/50 shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400/20 focus:border-purple-300 transition-all placeholder:text-purple-300 font-medium text-purple-900"
                            />
                        </div>

                        <FilterTab
                            onSortChange={setSortBy}
                            onFilterChange={setCategoryFilter}
                            onDateFilterChange={setDateFilter}
                            onPriorityFilterChange={setPriorityFilter}
                            activeSort={sortBy}
                            activeDate={dateFilter}
                            activeCategory={categoryFilter}
                            activePriority={priorityFilter}
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left Column - Analytics (3/12) */}
                        <div className="lg:col-span-3 space-y-6">
                            <AnalyticsSidebar />
                        </div>

                        {/* Middle Column - Active Tasks (6/12) */}
                        <div className="lg:col-span-6 space-y-6">
                            <div className="bg-white/60 p-5 px-6 rounded-[24px] border border-purple-100/50 shadow-sm backdrop-blur-md flex justify-between items-center">
                                <h2 className="text-xl font-black text-purple-950 flex items-center gap-3 tracking-tight">
                                    <div className="p-2 bg-purple-100 rounded-xl">
                                        <Sparkles className="w-5 h-5 text-purple-600" />
                                    </div>
                                    Missions
                                </h2>
                                {activeTasks.length > 0 && (
                                    <CreateTaskDialog onSuccess={() => fetchTasks(isAuthenticated)} />
                                )}
                            </div>

                            {isLoading ? (
                                <div className="flex justify-center p-20">
                                    <Loader2 className="h-10 w-10 animate-spin text-purple-600" />
                                </div>
                            ) : activeTasks.length === 0 ? (
                                <div className="p-16 border-2 rounded-[32px] text-center bg-white/60 backdrop-blur-md border-dashed border-purple-200 shadow-inner">
                                    <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-50 to-blue-50 shadow-sm">
                                        <BarChart3 className="h-7 w-7 text-purple-400" />
                                    </div>
                                    <p className="mb-2 text-xl font-bold text-gray-900">Your radar is clear</p>
                                    <p className="text-sm text-muted-foreground mb-8 max-w-[240px] mx-auto">Launch your first mission to start tracking your focus sessions.</p>
                                    <CreateTaskDialog onSuccess={() => fetchTasks(isAuthenticated)} />
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <AnalyticsSummary
                                        totalTasks={analytics?.totalTasks || 0}
                                        completionRate={analytics?.completionRate || 0}
                                    />
                                    <div className="space-y-6 min-h-[400px]">
                                        {paginatedTasks.map(task => (
                                            <TaskCard key={task.id} task={task} onUpdate={() => fetchTasks(isAuthenticated)} />
                                        ))}
                                    </div>

                                    {/* Pagination Controls */}
                                    {totalPages > 1 && (
                                        <div className="flex items-center justify-center gap-2 pt-4">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={currentPage === 1}
                                                onClick={() => setCurrentPage(prev => prev - 1)}
                                                className="rounded-xl border-purple-100 text-purple-600 hover:bg-purple-50 font-bold"
                                            >
                                                Previous
                                            </Button>
                                            <div className="flex items-center gap-1.5">
                                                {Array.from({ length: totalPages }).map((_, i) => (
                                                    <button
                                                        key={i}
                                                        onClick={() => setCurrentPage(i + 1)}
                                                        className={`h-8 w-8 rounded-lg text-xs font-black transition-all ${currentPage === i + 1 ? 'bg-purple-600 text-white shadow-md' : 'bg-white border border-purple-100 text-purple-400 hover:bg-purple-50'}`}
                                                    >
                                                        {i + 1}
                                                    </button>
                                                ))}
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                disabled={currentPage === totalPages}
                                                onClick={() => setCurrentPage(prev => prev + 1)}
                                                className="rounded-xl border-purple-100 text-purple-600 hover:bg-purple-50 font-bold"
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Right Column - Accomplished (3/12) */}
                        <div className="lg:col-span-3">
                            <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-purple-100 shadow-sm overflow-hidden flex flex-col max-h-[600px] sticky top-24">
                                <div className="p-5 border-b border-purple-50 flex items-center justify-between bg-white">
                                    <h3 className="text-[10px] font-black text-purple-900 flex items-center gap-2 uppercase tracking-[0.2em]">
                                        <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                                        Accomplished
                                    </h3>
                                    <Badge variant="outline" className="text-[10px] bg-green-50/50 border-green-100 text-green-600 font-black rounded-lg">
                                        {completedTasks.length}
                                    </Badge>
                                </div>

                                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                                    {completedTasks.length === 0 ? (
                                        <div className="p-8 text-center border border-dashed rounded-[24px] border-purple-100 bg-purple-50/30">
                                            <p className="text-[10px] font-black text-purple-300 uppercase tracking-widest leading-relaxed">
                                                No missions<br />finalized yet
                                            </p>
                                        </div>
                                    ) : (
                                        completedTasks.map(task => {
                                            const isExpanded = expandedTasks.has(task.id)
                                            return (
                                                <div key={task.id} className="bg-white rounded-2xl border border-purple-50 overflow-hidden hover:border-green-200 transition-all hover:shadow-sm">
                                                    <button
                                                        onClick={() => toggleTaskExpansion(task.id)}
                                                        className="w-full p-4 flex items-center justify-between group text-left"
                                                    >
                                                        <div className="flex items-center gap-3 truncate pr-2">
                                                            <div className={`transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
                                                                <ChevronDown className="w-4 h-4 text-purple-300 group-hover:text-purple-500" />
                                                            </div>
                                                            <div className="space-y-0.5 truncate">
                                                                <span className="text-xs font-bold text-gray-900 truncate block">{task.title}</span>
                                                                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">
                                                                    {task.priority}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="h-8 w-8 rounded-full bg-green-50 flex items-center justify-center flex-shrink-0 group-hover:bg-green-100 transition-colors">
                                                            <CheckCircle className="w-4 h-4 text-green-500" />
                                                        </div>
                                                    </button>

                                                    {isExpanded && (
                                                        <div className="px-4 pb-4 pt-0 space-y-3 animate-in fade-in slide-in-from-top-1 duration-200">
                                                            <div className="h-px bg-purple-50" />
                                                            <div className="space-y-2">
                                                                <div className="flex items-center gap-2 text-[9px] font-black text-purple-400 uppercase tracking-widest">
                                                                    <Clock className="w-3 h-3" />
                                                                    Started: {formatStartedAt(task)}
                                                                </div>
                                                                {task.description ? (
                                                                    <p className="text-[10px] text-gray-600 leading-relaxed font-medium">
                                                                        {task.description}
                                                                    </p>
                                                                ) : (
                                                                    <p className="text-[10px] text-gray-400 italic font-medium">
                                                                        No description provided
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )
                                        })
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer - E-E-A-T / Trust Signals */}
            <footer className="mt-20 border-t border-purple-100 bg-white/40 backdrop-blur-sm py-12">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div className="col-span-1 md:col-span-2 space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="h-6 w-6 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                                    <Home className="w-3.5 h-3.5 text-white" />
                                </div>
                                <span className="font-black text-lg tracking-tight text-purple-950">ANKA Tasklist</span>
                            </div>
                            <p className="text-sm text-gray-500 max-w-sm leading-relaxed">
                                Elite mission tracking for high-performance individuals. Built with precision and privacy at its core.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-black text-[10px] uppercase tracking-widest text-purple-900 mb-4">Platform</h4>
                            <ul className="space-y-2 text-sm text-gray-600 font-medium">
                                <li><a href="#" className="hover:text-purple-600 transition-colors">About Anka</a></li>
                                <li><a href="#" className="hover:text-purple-600 transition-colors">Mission Analytics</a></li>
                                <li><a href="#" className="hover:text-purple-600 transition-colors">Security</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-black text-[10px] uppercase tracking-widest text-purple-900 mb-4">Compliance</h4>
                            <ul className="space-y-2 text-sm text-gray-600 font-medium">
                                <li><a href="#" className="hover:text-purple-600 transition-colors">Privacy Policy</a></li>
                                <li><a href="#" className="hover:text-purple-600 transition-colors">Terms of Service</a></li>
                                <li><a href="#" className="hover:text-purple-600 transition-colors">ADA Statement</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="mt-12 pt-8 border-t border-purple-50 flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                            © 2026 ANKA LABS. ALL SYSTEMS OPERATIONAL.
                        </p>
                        <div className="flex items-center gap-6">
                            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">Verified Secure</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div >
    )
}
