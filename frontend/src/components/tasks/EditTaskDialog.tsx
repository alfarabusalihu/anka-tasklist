import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useTaskStore } from "@/store/useTaskStore"
import { useAuth } from "@/contexts/AuthContext"
import { useState, useEffect } from "react"
import { Loader2, Type, AlignLeft, Flag, CheckCircle2 } from "lucide-react"
import type { Task } from "@/api/tasks"

const taskSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
    status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]),
})

interface EditTaskDialogProps {
    task: Task
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: () => void
}

export function EditTaskDialog({ task, open, onOpenChange, onSuccess }: EditTaskDialogProps) {
    const [isLoading, setIsLoading] = useState(false)
    const { isAuthenticated } = useAuth()
    const patchTask = useTaskStore((state) => state.patchTask)

    const form = useForm<z.infer<typeof taskSchema>>({
        resolver: zodResolver(taskSchema),
        defaultValues: {
            title: task.title,
            description: task.description || "",
            priority: task.priority,
            status: task.status,
        }
    })

    const { register, handleSubmit, reset, setValue, formState: { errors } } = form

    // Reset form when task changes
    useEffect(() => {
        if (open) {
            reset({
                title: task.title,
                description: task.description || "",
                priority: task.priority,
                status: task.status,
            })
        }
    }, [task, open, reset])

    const onSubmit = async (data: z.infer<typeof taskSchema>) => {
        setIsLoading(true)
        try {
            await patchTask(task.id, data, isAuthenticated)
            onOpenChange(false)
            onSuccess()
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-white dark:bg-card border-purple-100 shadow-2xl rounded-3xl p-6">
                <DialogHeader className="mb-4">
                    <DialogTitle className="text-2xl font-bold text-gray-900 border-b border-purple-50 pb-2">Edit Task</DialogTitle>
                    <DialogDescription className="text-muted-foreground pt-1">
                        Refine your mission parameters.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    <div className="space-y-1.5">
                        <Label htmlFor="title" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Type className="w-3 h-3 text-purple-400" />
                            Title
                        </Label>
                        <Input
                            id="title"
                            {...register("title")}
                            className="bg-purple-50/30 border-purple-100 focus:bg-white transition-all rounded-xl h-10 text-sm"
                        />
                        {errors.title && <span className="text-red-500 text-[10px] uppercase font-bold">{errors.title.message}</span>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="description" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <AlignLeft className="w-3 h-3 text-purple-400" />
                            Description
                        </Label>
                        <Textarea
                            id="description"
                            {...register("description")}
                            className="bg-purple-50/30 border-purple-100 focus:bg-white transition-all rounded-xl resize-none min-h-[80px] text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="priority" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                <Flag className="w-3 h-3 text-purple-400" />
                                Priority
                            </Label>
                            <Select onValueChange={(val) => setValue("priority", val as any)} defaultValue={task.priority}>
                                <SelectTrigger className="bg-purple-50/30 border-purple-100 focus:bg-white transition-all rounded-xl h-10 text-xs">
                                    <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-purple-100 shadow-xl">
                                    <SelectItem value="LOW">Low</SelectItem>
                                    <SelectItem value="MEDIUM">Medium</SelectItem>
                                    <SelectItem value="HIGH">High</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="status" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                <CheckCircle2 className="w-3 h-3 text-purple-400" />
                                Status
                            </Label>
                            <Select onValueChange={(val) => setValue("status", val as any)} defaultValue={task.status}>
                                <SelectTrigger className="bg-purple-50/30 border-purple-100 focus:bg-white transition-all rounded-xl h-10 text-xs text-blue-600 font-bold">
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-purple-100 shadow-xl">
                                    <SelectItem value="PENDING">Pending</SelectItem>
                                    <SelectItem value="IN_PROGRESS">Processing</SelectItem>
                                    <SelectItem value="COMPLETED">Done</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <DialogFooter className="mt-6">
                        <Button type="submit" disabled={isLoading} className="w-full h-11 bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-100 rounded-xl font-black text-xs uppercase tracking-widest transition-all active:scale-95">
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Update Mission
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
