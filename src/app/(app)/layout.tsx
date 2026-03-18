import AppSidebar from '@/components/app-sidebar';
import MobileBottomNav from '@/components/mobile-bottom-nav';
import PageHeader from '@/components/page-header';
import {
  SidebarProvider,
  Sidebar,
  SidebarInset,
} from '@/components/ui/sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar>
        <AppSidebar />
      </Sidebar>
      <SidebarInset>
        <div className="flex h-full flex-col">
          <PageHeader />
          <main className="mobile-content-area flex-1 overflow-y-auto px-4 py-4 animate-fade-in md:px-6 md:py-6">
            {children}
          </main>
          <MobileBottomNav />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
