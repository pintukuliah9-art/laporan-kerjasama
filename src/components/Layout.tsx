import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, FileText, Settings, PlusCircle, Menu, Database, 
  Users, Briefcase, Megaphone, FolderOpen, ChevronDown, ChevronRight
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    'mitra': true,
    'internal': true
  });
  const location = useLocation();

  const toggleGroup = (group: string) => {
    setOpenGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const navGroups = [
    {
      id: 'mitra',
      label: 'Laporan Mitra',
      items: [
        { to: '/transactions', icon: Database, label: 'Data Transaksi' },
        { to: '/reports', icon: FileText, label: 'Daftar Laporan' },
        { to: '/create', icon: PlusCircle, label: 'Buat Laporan' },
      ]
    },
    {
      id: 'internal',
      label: 'Tim Internal',
      items: [
        { to: '/internal/marketing', icon: Megaphone, label: 'Marketing' },
        { to: '/internal/finance', icon: Briefcase, label: 'Keuangan' },
        { to: '/internal/admin', icon: FolderOpen, label: 'Administrasi' },
        { to: '/internal/hr', icon: Users, label: 'SDM (HR)' },
        { to: '/internal/reports', icon: FileText, label: 'Laporan Internal' },
        { to: '/internal/create', icon: PlusCircle, label: 'Buat Laporan Internal' },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-auto print:hidden flex flex-col",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-16 flex items-center px-6 border-b border-gray-200 shrink-0">
          <div className="flex items-center gap-2 font-bold text-xl text-blue-600">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
              S
            </div>
            <span>SIMKER</span>
          </div>
        </div>

        <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
          <NavLink
            to="/"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors mb-4",
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )
            }
          >
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>

          {navGroups.map((group) => (
            <div key={group.id} className="mb-4">
              <button
                onClick={() => toggleGroup(group.id)}
                className="flex items-center justify-between w-full px-4 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider hover:text-gray-600"
              >
                {group.label}
                {openGroups[group.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              
              {openGroups[group.id] && (
                <div className="mt-1 space-y-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors ml-2",
                          isActive
                            ? "bg-blue-50 text-blue-700"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        )
                      }
                    >
                      <item.icon size={18} />
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div className="pt-4 mt-4 border-t border-gray-100">
            <NavLink
              to="/settings"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )
              }
            >
              <Settings size={20} />
              Pengaturan
            </NavLink>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200 shrink-0">
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">
              A
            </div>
            <div className="text-sm">
              <p className="font-medium text-gray-900">Admin</p>
              <p className="text-gray-500 text-xs">admin@stis.ac.id</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white border-b border-gray-200 h-16 flex items-center px-4 justify-between print:hidden">
          <div className="font-bold text-lg text-gray-900">Sistem Laporan</div>
          <button onClick={() => setSidebarOpen(true)} className="p-2 text-gray-600">
            <Menu size={24} />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8 print:p-0 print:overflow-visible">
          {children}
        </main>
      </div>
    </div>
  );
}
