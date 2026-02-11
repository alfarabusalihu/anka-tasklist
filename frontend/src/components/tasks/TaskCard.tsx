import type { Task } from "@/api/tasks"
import { getActiveTimer, type TimeEntry } from "@/api/timeEntries"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CalendarDays, Clock, Trash2, Edit2, Play, Square } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { useState, useEffect } from "react"
import { useToast } from "@/components/ui/use-toast"
import { useTaskStore } from "@/store/useTaskStore"
import { useAuth } from "@/contexts/AuthContext"

import { EditTaskDialog } from "./EditTaskDialog"

interface TaskCardProps {
    task: Task
    onUpdate: () => void
}

function formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function TaskCard({ task, onUpdate }: TaskCardProps) {
    const { toast } = useToast()
    const { isAuthenticated } = useAuth()
    const { removeTask, patchTask, startTaskTimer, stopTaskTimer } = useTaskStore()
    const [isDeleting, setIsDeleting] = useState(false)
    const [isEditOpen, setIsEditOpen] = useState(false)
    const [activeTimer, setActiveTimer] = useState<TimeEntry | null>(null)
    const [currentTime, setCurrentTime] = useState(0)
    const [isTimerRunning, setIsTimerRunning] = useState(false)

    // Fetch active timer on mount
    useEffect(() => {
        if (!isAuthenticated) return
        const fetchActiveTimer = async () => {
            try {
                const response = await getActiveTimer(task.id)
                setActiveTimer(response.data)
                if (response.data) {
                    setIsTimerRunning(true)
                }
            } catch (error) {
                console.error("Failed to fetch active timer", error)
            }
        }
        fetchActiveTimer()
    }, [task.id, isAuthenticated])

    // Update current time when timer is running
    useEffect(() => {
        let interval: any
        if (isTimerRunning) {
            if (activeTimer) {
                interval = window.setInterval(() => {
                    const elapsed = Math.floor((Date.now() - new Date(activeTimer.startTime).getTime()) / 1000)
                    setCurrentTime(task.timeSpent + elapsed)
                }, 1000)
            } else if (!isAuthenticated) {
                // In-memory timer for guests
                const guestStart = Date.now()
                interval = window.setInterval(() => {
                    const elapsed = Math.floor((Date.now() - guestStart) / 1000)
                    setCurrentTime(task.timeSpent + elapsed)
                }, 1000)
            }
        } else {
            setCurrentTime(task.timeSpent)
        }
        return () => {
            if (interval) window.clearInterval(interval)
        }
    }, [isTimerRunning, activeTimer, task.timeSpent, isAuthenticated])

    const handleStartTimer = async () => {
        try {
            if (isAuthenticated) {
                await startTaskTimer(task.id, true)
                const response = await getActiveTimer(task.id)
                setActiveTimer(response.data)
            }
            setIsTimerRunning(true)
            toast({ title: "Timer started" })
        } catch (error) {
            toast({ title: "Failed to start timer", variant: "destructive" })
        }
    }

    const handleStopTimer = async () => {
        try {
            const elapsed = currentTime - task.timeSpent
            if (isAuthenticated && activeTimer) {
                await stopTaskTimer(task.id, activeTimer.id, true)
                setActiveTimer(null)
            } else {
                // Update local task in memory
                await patchTask(task.id, { timeSpent: task.timeSpent + elapsed }, false)
            }
            setIsTimerRunning(false)
            onUpdate()
            toast({ title: "Timer stopped" })
        } catch (error) {
            toast({ title: "Failed to stop timer", variant: "destructive" })
        }
    }


    const handleDelete = async () => {
        setIsDeleting(true)
        try {
            await removeTask(task.id, isAuthenticated)
            onUpdate()
            toast({ title: "Task deleted" })
        } catch (error) {
            toast({ title: "Failed to delete task", variant: "destructive" })
        } finally {
            setIsDeleting(false)
        }
    }

    const priorityColor: Record<string, string> = {
        LOW: "bg-green-500 text-white hover:bg-green-600",
        MEDIUM: "bg-yellow-500 text-white hover:bg-yellow-600",
        HIGH: "bg-red-500 text-white hover:bg-red-600",
    }

    return (
        <Card className={`hover:shadow-xl transition-all duration-300 border-purple-100 bg-white shadow-md hover:translate-y-[-2px] max-w-md mx-auto w-full overflow-hidden ${task.status === 'COMPLETED' ? 'opacity-80 grayscale-[0.1]' : ''}`}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-3 bg-purple-50/20">
                <div className="space-y-1.5 flex-1">
                    <CardTitle className={`text-lg font-bold tracking-tight text-gray-900 ${task.status === 'COMPLETED' ? 'line-through decoration-purple-400 opacity-60' : ''}`}>
                        {task.title}
                    </CardTitle>
                    <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                        <div className="flex items-center gap-1.5 py-0.5 px-2 bg-white rounded-full border border-purple-100 shadow-sm">
                            <CalendarDays className="w-3 h-3 text-purple-400" />
                            {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge className={priorityColor[task.priority] + " rounded-full px-2 py-0 h-5 text-[9px] font-black shadow-sm"}>
                                {task.priority}
                            </Badge>
                            <Badge variant="outline" className={`rounded-full px-2 py-0 h-5 text-[9px] font-black border-dashed ${task.status === 'COMPLETED' ? 'text-green-600 border-green-300 bg-green-50' : 'text-blue-600 border-blue-300 bg-blue-50'}`}>
                                {task.status === 'COMPLETED' ? 'DONE' : 'IN PROGRESS'}
                            </Badge>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-purple-100 hover:text-purple-600 transition-colors"
                        onClick={() => setIsEditOpen(true)}
                    >
                        <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    <EditTaskDialog
                        task={task}
                        open={isEditOpen}
                        onOpenChange={setIsEditOpen}
                        onSuccess={onUpdate}
                    />
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-destructive hover:bg-red-50 hover:text-red-600 transition-colors"
                        onClick={handleDelete}
                        disabled={isDeleting}
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                </div>
            </CardHeader>

            <CardContent className="py-4">
                {task.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed font-medium">
                        {task.description}
                    </p>
                )}
            </CardContent>

            <div className="px-6">
                <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-purple-100 to-transparent opacity-30" />
            </div>

            <CardFooter className="flex flex-col gap-3 py-4 bg-muted/10">
                <div className="flex items-center justify-between w-full p-3 bg-white rounded-2xl border border-purple-100 shadow-sm">
                    <div className="flex flex-col">
                        <span className="text-[9px] uppercase font-black text-purple-400 tracking-[0.2em] mb-0.5">Focus Goal</span>
                        <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-lg ${isTimerRunning ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-purple-50 text-purple-600'}`}>
                                <Clock className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-xl font-black text-purple-950 font-mono tracking-tighter">
                                {formatTime(currentTime)}
                            </span>
                        </div>
                    </div>

                    <div>
                        {isTimerRunning ? (
                            <Button
                                size="sm"
                                variant="destructive"
                                onClick={handleStopTimer}
                                className="rounded-xl px-5 h-10 shadow-lg shadow-red-100 font-black text-xs uppercase"
                            >
                                <Square className="w-3.5 h-3.5 mr-2 fill-current" />
                                Stop
                            </Button>
                        ) : (
                            <Button
                                size="sm"
                                variant="default"
                                onClick={handleStartTimer}
                                disabled={task.status === 'COMPLETED'}
                                className="rounded-xl px-5 h-10 bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-100 font-black text-xs uppercase transition-all active:scale-95"
                            >
                                <Play className="w-3.5 h-3.5 mr-2 fill-current" />
                                Start
                            </Button>
                        )}
                    </div>
                </div>
            </CardFooter>
        </Card>
    )
}
