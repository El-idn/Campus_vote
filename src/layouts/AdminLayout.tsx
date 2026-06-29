import { Link, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Vote, Users, BarChart3, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { cn } from '@/lib/utils'
import { useLocation } from 'react-router-dom'

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Overview' },
  { to: '/admin/elections', icon: Vote, label: 'Elections' },
  { to: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
]

export function AdminLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 flex-col border-r bg-secondary text-secondary-foreground md:flex">
        <div className="flex h-16 items-center gap-2 border-b border-secondary-foreground/10 px-6">
          <Users className="h-6 w-6 text-primary" />
          <span className="font-bold">Admin Panel</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                location.pathname === item.to || location.pathname.startsWith(item.to + '/')
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-secondary-foreground/10'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-secondary-foreground/10 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <p className="truncate text-sm text-secondary-foreground/70">{user?.fullName}</p>
            <ThemeToggle className="text-secondary-foreground hover:text-secondary-foreground" />
          </div>
          <Button variant="outline" size="sm" className="w-full" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b px-4 md:hidden">
          <span className="font-bold">Admin Panel</span>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <nav className="flex gap-2 overflow-x-auto border-b px-4 py-2 md:hidden">
          {navItems.map((item) => (
            <Link key={item.to} to={item.to}>
              <Button variant="outline" size="sm">
                <item.icon className="mr-1 h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>
        <main className="flex-1 overflow-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
