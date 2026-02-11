import { useEffect } from "react"
import { useTaskStore } from "@/store/useTaskStore"
import { useAuth } from "@/contexts/AuthContext"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, BarChart3, TrendingUp } from "lucide-react"

function formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${minutes}m`
}

export function AnalyticsSidebar() {
    const { isAuthenticated } = useAuth()
    const { analytics, refreshAnalytics } = useTaskStore()

    useEffect(() => {
        if (isAuthenticated) {
            refreshAnalytics(true)
        }
    }, [isAuthenticated, refreshAnalytics])

    if (!analytics) return (
        <div className="space-y-4 animate-pulse">
            <div className="h-8 w-32 bg-purple-100 rounded-lg mb-4" />
            {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-24 w-full bg-white rounded-2xl border border-purple-100" />
            ))}
        </div>
    )

    return (
        <div className="space-y-4 sticky top-24">
            <h3 className="text-sm font-black text-purple-900 flex items-center gap-2 mb-4 uppercase tracking-[0.2em] px-1 blur-[0.2px]">
                <BarChart3 className="w-4 h-4 text-purple-600" />
                Intelligence
            </h3>

            <Card className="bg-gradient-to-br from-purple-600 to-blue-600 border-none shadow-lg shadow-purple-200 overflow-hidden group transition-all hover:scale-[1.02]">
                <CardHeader className="p-4 pb-0">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest text-purple-100/80">Focus Time Today</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                    <div className="flex items-center justify-between">
                        <span className="text-2xl font-black text-white tracking-tighter">{formatTime(analytics.totalSecondsToday)}</span>
                        <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm group-hover:bg-white/30 transition-colors">
                            <Clock className="w-5 h-5 text-white" />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-white border-purple-100 shadow-sm overflow-hidden group hover:shadow-md transition-all">
                <CardHeader className="p-4 pb-0">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Missions Accomplished</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <span className="text-2xl font-black text-gray-900 tracking-tighter">{analytics.completedThisWeek}</span>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">This Week</p>
                        </div>
                        <div className="text-right">
                            <span className="text-lg font-bold text-purple-600">/ {analytics.completedTasks}</span>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Total</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-white border-purple-100 shadow-sm overflow-hidden group hover:shadow-md transition-all">
                <CardHeader className="p-4 pb-0">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Priority Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-4">
                    <div className="grid grid-cols-3 gap-2">
                        <div className="text-center p-2 bg-red-50 rounded-xl border border-red-100">
                            <p className="text-xs font-black text-red-600 leading-none mb-1">{analytics.priorityCounts.HIGH}</p>
                            <p className="text-[8px] font-bold text-red-400 uppercase tracking-tighter">High</p>
                        </div>
                        <div className="text-center p-2 bg-amber-50 rounded-xl border border-amber-100">
                            <p className="text-xs font-black text-amber-600 leading-none mb-1">{analytics.priorityCounts.MEDIUM}</p>
                            <p className="text-[8px] font-bold text-amber-400 uppercase tracking-tighter">Med</p>
                        </div>
                        <div className="text-center p-2 bg-blue-50 rounded-xl border border-blue-100">
                            <p className="text-xs font-black text-blue-600 leading-none mb-1">{analytics.priorityCounts.LOW}</p>
                            <p className="text-[8px] font-bold text-blue-400 uppercase tracking-tighter">Low</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-white border-purple-100 shadow-sm overflow-hidden group hover:shadow-md transition-all">
                <CardHeader className="p-4 pb-0">
                    <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Efficiency</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-2">
                    <div className="flex items-center justify-between">
                        <span className="text-2xl font-black text-gray-900 tracking-tighter">{Math.round(analytics.completionRate)}%</span>
                        <div className="p-2 bg-green-50 rounded-xl group-hover:bg-green-100 transition-colors">
                            <TrendingUp className="w-5 h-5 text-green-600" />
                        </div>
                    </div>
                    <div className="mt-2 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-green-500 rounded-full transition-all duration-1000"
                            style={{ width: `${analytics.completionRate}%` }}
                        />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
