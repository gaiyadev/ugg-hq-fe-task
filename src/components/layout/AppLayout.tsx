import { Outlet } from 'react-router-dom';
import { TopNav } from './TopNav';
import { Sidebar, MobileSidebar } from './Sidebar';
import { SidebarProvider } from '@/contexts/SidebarContext';
import { ThemeProvider } from '@/contexts/ThemeContext';

export const AppLayout = () => {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <div className="flex min-h-screen flex-col bg-background">
          {/* Mobile sliding sidebar */}
          <MobileSidebar />

          {/* Top navigation bar */}
          <TopNav />

          {/* Body */}
          <div className="flex flex-1 overflow-hidden">
            {/* Desktop persistent sidebar */}
            <Sidebar />

            {/* Main content */}
            <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ThemeProvider>
  );
};
