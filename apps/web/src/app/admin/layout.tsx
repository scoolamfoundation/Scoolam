'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  BookOpen,
  LayoutDashboard,
  LogOut,
  Loader2,
  Library,
  ChevronDown,
  ChevronRight,
  Menu,
  X,
  ImageIcon,
  FileText,
  Zap,
  ScrollText,
  Shield,
  Settings,
  Star,
  Bell,
} from 'lucide-react';
import { authClient } from '@/lib/auth-client';

interface NavChild {
  label: string;
  href: string;
  icon: React.ElementType;
}
interface NavItem {
  label: string;
  href?: string;
  icon: React.ElementType;
  children?: NavChild[];
  badge?: string;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === '/admin/login';

  const [checking, setChecking] = useState(!isLoginPage);
  const [adminName, setAdminName] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    Library: pathname.startsWith('/admin/library'),
  });

  useEffect(() => {
    if (isLoginPage) return;
    fetch('/api/admin/me')
      .then(async (res) => {
        if (!res.ok) {
          router.replace('/admin/login');
        } else {
          const data = await res.json();
          setAdminName(data.user?.name ?? 'Admin');
          setChecking(false);
        }
      })
      .catch(() => router.replace('/admin/login'));
  }, [isLoginPage, router]);

  const handleSignOut = async () => {
    await authClient.signOut();
    router.replace('/admin/login');
  };

  const toggleSection = (label: string) => {
    setExpandedSections((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  const navItems: NavItem[] = [
    { label: 'Topics', href: '/admin', icon: LayoutDashboard },
    {
      label: 'Library',
      icon: Library,
      children: [
        { label: 'Infographics', href: '/admin/library?tab=infographics', icon: ImageIcon },
        { label: 'Worksheets', href: '/admin/library?tab=worksheets', icon: FileText },
      ],
    },
    { label: 'Daily MCQ', href: '/admin/daily-mcq', icon: Zap },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
    { label: 'Manage Subscription', href: '/admin/subscription', icon: Star },
    { label: 'Terms of Service', href: '/admin/terms', icon: ScrollText },
    { label: 'Privacy Policy', href: '/admin/privacy', icon: Shield },
  ];

  const isActive = (href: string) => {
    const path = href.split('?')[0];
    if (path === '/admin') return pathname === '/admin';
    if (path === '/admin/library') return pathname.startsWith('/admin/library');
    return pathname.startsWith(path);
  };

  const isLibraryActive = pathname.startsWith('/admin/library');

  if (isLoginPage) return <>{children}</>;

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#0D4C3E] flex items-center justify-center">
            <BookOpen size={22} className="text-white" />
          </div>
          <div className="flex items-center gap-2 text-gray-400">
            <Loader2 className="animate-spin" size={16} />
            <span className="text-sm font-medium">Verifying access…</span>
          </div>
        </div>
      </div>
    );
  }

  const initials = adminName
    ? adminName
        .split(' ')
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'A';

  return (
    <div className="min-h-screen bg-[#F4F6FA] flex">
      {/* ── Sidebar ── */}
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-[72px]'} bg-[#0D4C3E] flex flex-col transition-all duration-200 shrink-0 min-h-screen sticky top-0 h-screen shadow-xl`}
      >
        {/* Logo row */}
        <div
          className={`flex items-center ${sidebarOpen ? 'gap-3 px-5' : 'justify-center px-0'} py-5 border-b border-white/10`}
        >
          {sidebarOpen ? (
            <>
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <BookOpen size={18} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-bold text-base leading-tight">Scoolam</p>
                <p className="text-white/50 text-[10px] font-medium tracking-wider">ADMIN PANEL</p>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-white/40 hover:text-white transition-colors p-1"
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-white/70 hover:text-white transition-colors w-full flex justify-center py-1"
            >
              <Menu size={20} />
            </button>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 overflow-y-auto">
          <div className="space-y-0.5 px-3">
            {navItems.map((item) => {
              const hasChildren = !!item.children;
              const sectionExpanded = expandedSections[item.label];
              const active = item.href ? isActive(item.href) : isLibraryActive;

              if (hasChildren) {
                return (
                  <div key={item.label}>
                    <button
                      onClick={() => toggleSection(item.label)}
                      title={!sidebarOpen ? item.label : undefined}
                      className={`w-full flex items-center ${sidebarOpen ? 'gap-3 px-3' : 'justify-center px-0'} py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        isLibraryActive
                          ? 'bg-white/15 text-white'
                          : 'text-white/65 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <item.icon size={18} className="shrink-0" />
                      {sidebarOpen && (
                        <>
                          <span className="flex-1 text-left">{item.label}</span>
                          {sectionExpanded ? (
                            <ChevronDown size={14} className="text-white/50" />
                          ) : (
                            <ChevronRight size={14} className="text-white/50" />
                          )}
                        </>
                      )}
                    </button>
                    {sidebarOpen && sectionExpanded && item.children && (
                      <div className="ml-4 mt-1 mb-1 space-y-0.5 pl-3 border-l border-white/10">
                        {item.children.map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                              pathname.startsWith('/admin/library')
                                ? 'bg-white/15 text-white font-semibold'
                                : 'text-white/55 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            <child.icon size={14} className="shrink-0" />
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href!}
                  title={!sidebarOpen ? item.label : undefined}
                  className={`flex items-center ${sidebarOpen ? 'gap-3 px-3' : 'justify-center px-0'} py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'text-white/65 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon size={18} className="shrink-0" />
                  {sidebarOpen && <span className="flex-1">{item.label}</span>}
                  {sidebarOpen && active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white/80 shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom user area */}
        <div className="border-t border-white/10 p-3">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 px-2 py-1">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <span className="text-white text-xs font-bold">{initials}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold truncate">{adminName}</p>
                <p className="text-white/40 text-[10px]">Administrator</p>
              </div>
              <button
                onClick={() => void handleSignOut()}
                className="text-white/50 hover:text-red-300 transition-colors p-1.5 rounded-lg hover:bg-white/10"
                title="Sign Out"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => void handleSignOut()}
              className="text-white/50 hover:text-red-300 transition-colors w-full flex justify-center py-2 rounded-xl hover:bg-white/10"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200/70 px-6 py-3.5 flex items-center justify-between sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            {/* Breadcrumb */}
            <div className="flex items-center gap-1.5 text-sm">
              <span className="text-gray-400 font-medium">Admin</span>
              <ChevronRight size={14} className="text-gray-300" />
              <span className="text-gray-900 font-semibold">
                {navItems
                  .flatMap((item) =>
                    item.href && isActive(item.href)
                      ? [item.label]
                      : (item.children ?? [])
                          .filter((c) => pathname.startsWith(c.href.split('?')[0]))
                          .map((c) => c.label)
                  )
                  .find(Boolean) ?? 'Dashboard'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors">
              <Bell size={18} className="text-gray-500" />
            </button>
            <div className="flex items-center gap-2.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
              <div className="w-7 h-7 rounded-lg bg-[#0D4C3E] flex items-center justify-center">
                <span className="text-white text-xs font-bold">{initials}</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-gray-800 text-sm font-semibold leading-none">{adminName}</p>
                <p className="text-gray-400 text-[10px] mt-0.5">Admin</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-6xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
