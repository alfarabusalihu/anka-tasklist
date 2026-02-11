import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

export interface InputProps
    extends React.InputHTMLAttributes<HTMLInputElement> {
    onClear?: () => void
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, onClear, value, onChange, ...props }, ref) => {
        const hasValue = value !== undefined && value !== null && value !== ""

        return (
            <div className="relative w-full group">
                <input
                    type={type}
                    value={value}
                    onChange={onChange}
                    className={cn(
                        "flex h-10 w-full rounded-md border border-input bg-background/95 px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 pr-10 shadow-sm",
                        className
                    )}
                    ref={ref}
                    {...props}
                />
                {hasValue && onClear && (
                    <button
                        type="button"
                        onClick={onClear}
                        className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <X className="h-3 w-3" />
                    </button>
                )}
            </div>
        )
    }
)
Input.displayName = "Input"

export { Input }
