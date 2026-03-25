import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CheckSquare, 
  ShieldAlert, 
  FileText, 
  Settings,
  BrainCircuit,
  Workflow
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useLocation, Link } from 'react-router-dom';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Users, label: 'Employees', path: '/employees' },
  { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
  { icon: Workflow, label: 'AI Pipeline', path: '/pipeline' },
  { icon: FileText, label: 'Audit Logs', path: '/logs' },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <div className="w-64 h-screen bg-white border-r border-slate-200 flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
          <BrainCircuit size={24} />
        </div>
        <span className="text-xl font-bold tracking-tight text-slate-900">FlowMind AI</span>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.label}
              to={item.path}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-blue-50 text-primary font-bold shadow-sm shadow-blue-50" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <item.icon size={20} className={cn(isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-600")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-100">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 transition-all font-medium">
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
}
