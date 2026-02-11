import { BarChart3, TrendingUp } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface AnalyticsSummaryProps {
    totalTasks: number;
    completionRate: number;
}

export function AnalyticsSummary({ totalTasks, completionRate }: AnalyticsSummaryProps) {
    return (
        <div className="grid grid-cols-2 gap-4">
            <Card className="bg-white/60 backdrop-blur-md border-purple-100 shadow-sm overflow-hidden group hover:shadow-md transition-all rounded-[24px]">
                <CardContent className="p-4 flex items-center justify-between">
                    <div className="space-y-0.5">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Missions</p>
                        <p className="text-2xl font-black text-purple-950 tracking-tighter">{totalTasks}</p>
                    </div>
                    <div className="p-2.5 bg-purple-50 rounded-xl group-hover:bg-purple-100 transition-colors">
                        <BarChart3 className="w-5 h-5 text-purple-600" />
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-md border-purple-100 shadow-sm overflow-hidden group hover:shadow-md transition-all rounded-[24px]">
                <CardContent className="p-4 flex items-center justify-between">
                    <div className="space-y-0.5 w-full mr-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Completion Rate</p>
                        <div className="flex items-center justify-between">
                            <p className="text-2xl font-black text-emerald-950 tracking-tighter">{Math.round(completionRate)}%</p>
                        </div>
                        <div className="mt-1 h-1 w-full bg-emerald-50 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-emerald-500 rounded-full transition-all duration-1000"
                                style={{ width: `${completionRate}%` }}
                            />
                        </div>
                    </div>
                    <div className="p-2.5 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors shrink-0">
                        <TrendingUp className="w-5 h-5 text-emerald-600" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
