import useAppStore from '@/stores/useAppStore'
import { Cloud, CloudOff } from 'lucide-react'

export function CloudStatusBadge() {
  const { cloudConnected } = useAppStore()

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-3 py-2 rounded-full border shadow-lg text-xs font-semibold transition-all duration-300 ${
        cloudConnected
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-400 dark:border-emerald-800'
          : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800'
      }`}
    >
      {cloudConnected ? (
        <Cloud className="h-4 w-4 animate-pulse" />
      ) : (
        <CloudOff className="h-4 w-4 opacity-70" />
      )}
      {cloudConnected ? 'Supabase Online' : 'Modo Offline (Local)'}
    </div>
  )
}
