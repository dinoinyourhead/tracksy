import React from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Clock, Folder, Tag, Settings, LogOut, User } from 'lucide-react'
import { logout } from '@/lib/actions/auth'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/entries', label: 'Zeiten', icon: Clock },
    { href: '/projects', label: 'Projekte', icon: Folder },
    { href: '/categories', label: 'Kategorien', icon: Tag },
    { href: '/settings', label: 'Einstellungen', icon: Settings },
  ]

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col fixed inset-y-0 left-0 glass border-r border-border/40 z-30">
        <div className="flex flex-col h-full justify-between p-6">
          <div className="space-y-8">
            {/* Typography-based Premium Logo */}
            <div className="flex items-center gap-2.5 px-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-500/20">
                T
              </div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Tracksy
              </span>
            </div>

            {/* Nav Menu */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-zinc-400 hover:text-foreground hover:bg-zinc-800/40 transition-all duration-200 group"
                  >
                    <Icon className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* User Widget + Logout */}
          <div className="border-t border-border/40 pt-4 space-y-4">
            <div className="flex items-center gap-3 px-2">
              <div className="w-9 h-9 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300 font-bold border border-border">
                <User className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-zinc-200 truncate">
                  User
                </p>
                <p className="text-xs text-zinc-500 truncate">{user.email}</p>
              </div>
            </div>

            <form action={logout}>
              <button
                type="submit"
                className="w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-destructive/80 hover:text-destructive hover:bg-destructive/10 transition-all duration-200 group"
              >
                <LogOut className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                <span className="text-sm font-medium">Abmelden</span>
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-6 py-4 glass border-b border-border/40 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white text-sm">
            T
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Tracksy
          </span>
        </div>
        <form action={logout}>
          <button type="submit" className="p-2 text-zinc-400 hover:text-destructive transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </form>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 md:pl-64 min-h-[calc(100vh-68px)] md:min-h-screen flex flex-col pb-20 md:pb-0">
        <div className="flex-1 px-4 py-8 md:p-8 max-w-7xl w-full mx-auto animate-in fade-in duration-500">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass border-t border-border/40 py-2.5 px-4 flex justify-around items-center z-30">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 text-zinc-400 hover:text-primary transition-colors py-1 px-3"
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
