import { Link, Outlet, useNavigate } from 'react-router-dom'
import { Home, Vote, BarChart3, Bell, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { ThemeToggle } from '@/components/shared/ThemeToggle'

const navItems = [
  { to: '/dashboard', icon: Home, label: 'Dashboard' },
  { to: '/explore', icon: Vote, label: 'Elections' },
  { to: '/notifications', icon: Bell, label: 'Alerts' },
]

export function StudentLayout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <Link to="/dashboard" className="font-bold text-primary">
            CampusVote NG
          </Link>
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
          </div>
          <div className="hidden items-center gap-4 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-1 text-sm font-medium hover:text-primary"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
            <span className="text-sm text-muted-foreground">{user?.fullName}</span>
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-6 pb-20 md:pb-6">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background md:hidden">
        <div className="flex justify-around py-2">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex flex-col items-center gap-1 px-3 py-2 text-xs text-muted-foreground hover:text-primary"
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
          <Link
            to="/explore"
            className="flex flex-col items-center gap-1 px-3 py-2 text-xs text-muted-foreground hover:text-primary"
          >
            <BarChart3 className="h-5 w-5" />
            Results
          </Link>
        </div>
      </nav>
    </div>
  )
}
