import { Bell } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { useUnreadCount } from "@/hooks/use-unread-count";

/** Links to the notifications page and shows how many are unread. */
export const NotificationBell = () => {
  const count = useUnreadCount();

  return (
    <Button variant="ghost" size="icon" className="relative" asChild>
      <Link
        to="/notifications"
        aria-label={count > 0 ? `Notifications, ${count} unread` : "Notifications"}
      >
        <Bell />
        {count > 0 && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-0.5 min-w-5 rounded-full bg-destructive px-1 text-center text-xs leading-5 font-medium text-white"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Link>
    </Button>
  );
};
