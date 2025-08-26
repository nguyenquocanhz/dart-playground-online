import * as React from 'react'
import { cn } from '@/lib/utils'

const DialogContext = React.createContext<{ open: boolean; setOpen: (v: boolean) => void } | null>(null)

export function Dialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return <DialogContext.Provider value={{ open, setOpen }}>{children}</DialogContext.Provider>
}

export function DialogTrigger({ asChild, children }: { asChild?: boolean; children: React.ReactElement }) {
  const ctx = React.useContext(DialogContext)!
  const onClick = () => ctx.setOpen(true)
  if (asChild) return React.cloneElement(children, { onClick: (e: any) => { children.props.onClick?.(e); onClick() } })
  return <button onClick={onClick}>{children}</button>
}

export function DialogContent({ className, children }: React.HTMLAttributes<HTMLDivElement>) {
  const ctx = React.useContext(DialogContext)!
  if (!ctx.open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className={cn('w-full max-w-lg rounded-2xl border bg-white p-4 shadow-lg dark:bg-neutral-900', className)}>
        {children}
      </div>
    </div>
  )
}

export function DialogHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-2', className)} {...props} />
}

export function DialogTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-lg font-semibold', className)} {...props} />
}
