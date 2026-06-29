import { useQuery } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState } from '@/components/shared/EmptyState'
import { Skeleton } from '@/components/ui/skeleton'
import { notificationService } from '@/services/api'
import { formatDateTime } from '@/utils/format'

export default function NotificationsPage() {
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.getAll,
  })

  return (
    <div>
      <PageHeader title="Notifications" description="Stay updated on election activity" />

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <Card key={notif.id} className={notif.read ? 'opacity-70' : ''}>
              <CardContent className="flex items-start gap-4 p-4">
                <div className="rounded-full bg-primary/10 p-2">
                  <Bell className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{notif.title}</h3>
                    {!notif.read && <Badge variant="success">New</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{notif.message}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatDateTime(notif.createdAt)}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="No notifications" description="You're all caught up!" />
      )}
    </div>
  )
}
