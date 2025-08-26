import * as React from 'react'
import { cn } from '@/lib/utils'

type TabsContextType = { value: string; onValueChange?: (v: string) => void }
const TabsContext = React.createContext<TabsContextType | null>(null)

export function Tabs({ value, onValueChange, className, ...props }: React.HTMLAttributes<HTMLDivElement> & TabsContextType) {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div className={cn('', className)} {...props} />
    </TabsContext.Provider>
  )
}

export function TabsList({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('inline-flex items-center gap-2 rounded-xl border bg-muted p-1', className)} {...props} />
}

export function TabsTrigger({ value, className, ...props }: React.HTMLAttributes<HTMLButtonElement> & { value: string }) {
  const ctx = React.useContext(TabsContext)!
  const active = ctx.value === value
  return (
    <button
      onClick={() => ctx.onValueChange?.(value)}
      className={cn('px-3 py-1.5 rounded-lg text-sm', active ? 'bg-white shadow dark:bg-neutral-800' : 'opacity-70 hover:opacity-100', className)}
      {...props}
    />
  )
}

export function TabsContent({ value, className, ...props }: React.HTMLAttributes<HTMLDivElement> & { value: string }) {
  const ctx = React.useContext(TabsContext)!
  if (ctx.value !== value) return null
  return <div className={cn('mt-3', className)} {...props} />
}
