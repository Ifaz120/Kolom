import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from "lucide-react"
import { Toaster as Sonner } from "sonner"
import { useTheme } from "@/context/ThemeContext"

const Toaster = ({ ...props }) => {
  const { theme } = useTheme()
  return (
    <Sonner
      theme={theme}
      // pointerEvents: an open dialog turns the rest of the page off, and a tap would go through the toast.
      toastOptions={{ style: { boxShadow: "var(--elev-float)", fontSize: "0.9375rem", pointerEvents: "auto" } }}
      className="toaster group"
      position="bottom-right"
      mobileOffset={{ bottom: "calc(1rem + env(safe-area-inset-bottom))" }}
      icons={{
        success: <CircleCheckIcon className="size-4 text-success" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4 text-destructive" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={{
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
        "--border-radius": "0.75rem",
        fontFamily: "inherit",
      }}
      {...props}
    />
  )
}

export { Toaster }
