import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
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
import { useState } from "react"
import { Loader2, Plus, Type, AlignLeft, Flag } from "lucide-react"

const taskSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().optional(),
    priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
})

export function CreateTaskDialog({ onSuccess }: { onSuccess: () => void }) {
    const [open, setOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const { isAuthenticated } = useAuth()
    const addTask = useTaskStore((state) => state.addTask)

    const form = useForm<z.infer<typeof taskSchema>>({
        resolver: zodResolver(taskSchema),
        defaultValues: {
            title: "",
            description: "",
            priority: "MEDIUM"
        }
    })

    const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = form

    const onSubmit = async (data: z.infer<typeof taskSchema>) => {
        setIsLoading(true)
        try {
            await addTask(data, isAuthenticated)
            setOpen(false)
            reset()
            onSuccess()
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-100 rounded-xl px-6">
                    <Plus className="mr-2 h-4 w-4" /> Add Task
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] bg-white dark:bg-card border-purple-100 shadow-2xl rounded-3xl p-6">
                <DialogHeader className="mb-4">
                    <DialogTitle className="text-2xl font-bold text-gray-900 border-b border-purple-50 pb-2">New Task</DialogTitle>
                    <DialogDescription className="text-muted-foreground pt-1">
                        Define your next challenge.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="title" className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Type className="w-3 h-3 text-purple-400" />
                            Title
                        </Label>
                        <Input
                            id="title"
                            {...register("title")}
                            placeholder="What needs to be done?"
                            className="bg-purple-50/30 border-purple-100 focus:bg-white transition-all rounded-xl h-11"
                            onClear={() => setValue("title", "")}
                            value={watch("title")}
                        />
                        {errors.title && <span className="text-red-500 text-[10px] font-bold uppercase tracking-tighter">{errors.title.message}</span>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <AlignLeft className="w-3 h-3 text-purple-400" />
                            Description
                        </Label>
                        <Textarea
                            id="description"
                            {...register("description")}
                            placeholder="Add some details..."
                            className="bg-purple-50/30 border-purple-100 focus:bg-white transition-all rounded-xl resize-none min-h-[100px]"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="priority" className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                            <Flag className="w-3 h-3 text-purple-400" />
                            Priority
                        </Label>
                        <Select onValueChange={(val) => setValue("priority", val as any)} defaultValue="MEDIUM">
                            <SelectTrigger className="bg-purple-50/30 border-purple-100 focus:bg-white transition-all rounded-xl h-11">
                                <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-purple-100 shadow-xl">
                                <SelectItem value="LOW" className="focus:bg-green-50 focus:text-green-700">Low</SelectItem>
                                <SelectItem value="MEDIUM" className="focus:bg-yellow-50 focus:text-yellow-700">Medium</SelectItem>
                                <SelectItem value="HIGH" className="focus:bg-red-50 focus:text-red-700">High</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <DialogFooter className="mt-8 border-t border-purple-50 pt-4">
                        <Button type="submit" disabled={isLoading} className="w-full h-12 bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-200 rounded-xl font-bold text-lg transition-all active:scale-95">
                            {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                            Create Mission
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
