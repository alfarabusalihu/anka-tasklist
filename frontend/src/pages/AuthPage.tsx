import { useState } from "react"
import { LoginForm } from "@/components/auth/LoginForm"
import { RegisterForm } from "@/components/auth/RegisterForm"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

export function AuthPage() {
    const [isLogin, setIsLogin] = useState(true)

    const GoogleIcon = () => (
        <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
            />
            <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
        </svg>
    )

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-100/30 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px]" />

            <div className="w-full max-w-[460px] relative">
                <div className="bg-white dark:bg-card rounded-[40px] shadow-2xl border border-purple-100/50 overflow-hidden relative">
                    {/* Close button */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => window.location.href = '/'}
                        className="absolute top-6 right-6 h-8 w-8 rounded-full hover:bg-purple-50 hover:text-purple-600 z-20"
                    >
                        <X className="w-4 h-4" />
                    </Button>

                    <div className="p-8 sm:p-10">
                        {/* Header Section */}
                        <div className="mb-10 flex items-start justify-between">
                            <div className="space-y-1">
                                <h1 className="text-3xl font-black tracking-tighter text-gray-900 leading-none">
                                    {isLogin ? "Welcome" : "Connect"}
                                </h1>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest px-0.5">
                                    {isLogin ? "Access your mandate" : "Start your mission"}
                                </p>
                            </div>

                            {/* Top Right Toggle */}
                            <div className="flex bg-purple-50/50 p-1 rounded-2xl border border-purple-100 self-center mr-8">
                                <button
                                    onClick={() => setIsLogin(true)}
                                    className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isLogin ? 'bg-white text-purple-600 shadow-sm' : 'text-purple-400 hover:text-purple-500'}`}
                                >
                                    Log In
                                </button>
                                <button
                                    onClick={() => setIsLogin(false)}
                                    className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!isLogin ? 'bg-white text-purple-600 shadow-sm' : 'text-purple-400 hover:text-purple-500'}`}
                                >
                                    Sign Up
                                </button>
                            </div>
                        </div>

                        {/* Forms */}
                        <div className="min-h-[240px]">
                            {isLogin ? <LoginForm /> : <RegisterForm onSuccess={() => setIsLogin(true)} />}
                        </div>

                        {/* Social Login */}
                        <div className="mt-8">
                            <Button
                                variant="outline"
                                className="w-full h-14 border-purple-100 hover:bg-purple-50 rounded-[20px] gap-4 font-black text-[11px] uppercase tracking-widest text-gray-700 shadow-sm transition-all hover:shadow-md hover:scale-[1.01] active:scale-[0.99]"
                                onClick={() => window.location.href = '/api/auth/google'}
                            >
                                <GoogleIcon />
                                Continue with Google
                            </Button>
                        </div>
                    </div>

                    {/* Footer Branding */}
                    <div className="bg-purple-50/30 py-4 px-8 text-center border-t border-purple-50">
                        <p className="text-[9px] text-purple-300 uppercase tracking-[0.4em] font-black">
                            Secure & Encrypted Focus Environment
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
