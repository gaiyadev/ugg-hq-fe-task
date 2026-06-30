import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { PermissionGate } from '../auth/PermissionGate';
import { useSidebar } from '@/contexts/SidebarContext';
import {
  LayoutDashboard,
  FileText,
  Users,
  Shield,
  Key,
  GitBranch,
  ClipboardList,
  X,
} from 'lucide-react';

interface NavLink {
  name: string;
  href: string;
  icon: React.ReactNode;
  permission?: string;
}

const links: NavLink[] = [
  { name: 'Dashboard',    href: '/',            icon: <LayoutDashboard className="h-4 w-4" /> },
  { name: 'Resources',    href: '/resources',   icon: <FileText className="h-4 w-4" />,        permission: 'resources.view' },
  { name: 'Users',        href: '/users',       icon: <Users className="h-4 w-4" />,            permission: 'users.view' },
  { name: 'Roles',        href: '/roles',       icon: <Shield className="h-4 w-4" />,           permission: 'roles.view' },
  { name: 'Permissions',  href: '/permissions', icon: <Key className="h-4 w-4" />,              permission: 'permissions.view' },
  { name: 'Workflow',     href: '/workflow',    icon: <GitBranch className="h-4 w-4" /> },
  { name: 'Audit Logs',   href: '/audit-logs',  icon: <ClipboardList className="h-4 w-4" />,   permission: 'audit.view' },
];

interface SidebarProps {
  className?: string;
}

const SidebarContent = ({ onLinkClick }: { onLinkClick?: () => void }) => {
  const location = useLocation();

  return (
    <nav className="flex flex-col gap-1 p-3">
      <div className="mb-4 px-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/70">
          Main Menu
        </p>
      </div>
      {links.map((link) => {
        const isActive =
          location.pathname === link.href ||
          (link.href !== '/' && location.pathname.startsWith(link.href));

        const LinkEl = (
          <Link
            key={link.href}
            to={link.href}
            onClick={onLinkClick}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
              isActive
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <span className={cn('shrink-0', isActive ? 'text-primary-foreground' : 'text-muted-foreground')}>
              {link.icon}
            </span>
            {link.name}
            {isActive && (
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary-foreground opacity-70" />
            )}
          </Link>
        );

        if (link.permission) {
          return (
            <PermissionGate key={link.href} permissions={link.permission}>
              {LinkEl}
            </PermissionGate>
          );
        }

        return LinkEl;
      })}
    </nav>
  );
};

/** Desktop sidebar — always visible on md+ */
export const Sidebar = ({ className }: SidebarProps) => {
  return (
    <aside
      className={cn(
        'hidden md:flex flex-col w-64 border-r bg-card/60 backdrop-blur-sm shrink-0',
        className
      )}
    >
      {/* Brand logo area */}
      <div className="flex h-14 items-center border-b px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs font-bold">
            UG
          </div>
          <span className="font-bold text-sm">UGG-HQ</span>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto">
        <SidebarContent />
      </div>

      <div className="border-t p-3">
        <p className="text-center text-xs text-muted-foreground/50">v1.0.0</p>
      </div>
    </aside>
  );
};

/** Mobile drawer sidebar */
export const MobileSidebar = () => {
  const { isOpen, close } = useSidebar();

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50 md:hidden"
        onClick={close}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-background border-r shadow-xl md:hidden">
        {/* Header */}
        <div className="flex h-14 items-center justify-between border-b px-4">
          <Link to="/" className="flex items-center gap-2" onClick={close}>
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground text-xs font-bold">
              UG
            </div>
            <span className="font-bold text-sm">UGG-HQ</span>
          </Link>
          <button
            onClick={close}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <SidebarContent onLinkClick={close} />
        </div>

        <div className="border-t p-3">
          <p className="text-center text-xs text-muted-foreground/50">v1.0.0</p>
        </div>
      </aside>
    </>
  );
};
