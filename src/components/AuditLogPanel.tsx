import React from 'react';
import { AuditLog } from '../types';
import { formatDate, cn } from '../lib/utils';
import { Terminal, Info, AlertTriangle, CheckCircle2, XCircle, FileText } from 'lucide-react';

interface AuditLogPanelProps {
  logs: AuditLog[];
}

const levelIcons = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle2,
  error: XCircle,
};

const levelColors = {
  info: 'text-blue-500',
  warning: 'text-amber-500',
  success: 'text-emerald-500',
  error: 'text-rose-500',
};

export function AuditLogPanel({ logs }: AuditLogPanelProps) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-full flex flex-col">
      <h3 className="text-lg font-bold mb-6 text-slate-800 flex items-center gap-2">
        <FileText size={20} className="text-slate-400" />
        Audit Logs
      </h3>
      <div className="flex-1 space-y-4 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
        {logs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-400 italic text-sm">
            No logs available.
          </div>
        ) : (
          logs.map((log) => {
            const Icon = levelIcons[log.level] || Info;
            return (
              <div key={log.id} className="flex gap-3 p-3.5 rounded-xl bg-slate-50/50 border border-slate-100/50 hover:border-slate-200 transition-all group">
                <div className={cn("mt-0.5 transition-all group-hover:scale-110", levelColors[log.level])}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{log.agent}</span>
                    <span className="text-[10px] text-slate-400 font-bold">{formatDate(log.timestamp)}</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-snug break-words font-medium">{log.message}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
