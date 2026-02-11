import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/contexts/AuthContext"
import { login as loginApi } from "@/api/auth"
import { useState } from "react"
import { Loader2, Lock, Mail, Eye, EyeOff } from "lucide-react"

const formSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
})

type FormValues = z.infer<typeof formSchema>

export function LoginForm() {
    const { login } = useAuth()
    const [isLoading, setIsLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    async function onSubmit(values: FormValues) {
        setIsLoading(true)
        setError("")
        try {
            const response = await loginApi(values)
            login(response.data.access_token, response.data.user)
        } catch (err: any) {
            console.error(err)
            setError(err.response?.data?.message || "Login failed")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm font-medium">
                    {error}
                </div>
            )}

            <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1" htmlFor="email">
                    Email
                </label>
                <div className="relative group">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-400 z-10 transition-colors group-focus-within:text-purple-600" />
                    <Input
                        id="email"
                        placeholder="name@example.com"
                        className="pl-10 h-12 bg-purple-50/30 border-purple-100 focus:bg-white transition-all rounded-xl shadow-sm"
                        {...form.register("email")}
                        value={form.watch("email")}
                    />
                </div>
                {form.formState.errors.email && (
                    <p className="text-[10px] uppercase font-bold text-red-500 ml-1">
                        {form.formState.errors.email.message}
                    </p>
                )}
            </div>

            <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1" htmlFor="password">
                    Password
                </label>
                <div className="relative group">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-purple-400 z-10 transition-colors group-focus-within:text-purple-600" />
                    <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        className="pl-10 pr-10 h-12 bg-purple-50/30 border-purple-100 focus:bg-white transition-all rounded-xl shadow-sm"
                        {...form.register("password")}
                        value={form.watch("password")}
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 hover:text-purple-600 transition-colors z-20"
                    >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                </div>
                {form.formState.errors.password && (
                    <p className="text-[10px] uppercase font-bold text-red-500 ml-1">
                        {form.formState.errors.password.message}
                    </p>
                )}
            </div>

            <Button type="submit" className="w-full h-12 bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-200 rounded-xl font-black text-xs uppercase tracking-widest transition-all active:scale-95" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Log In
            </Button>
        </form>
    )
}
