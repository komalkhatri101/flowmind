import React from 'react';
import { 
  Brain, 
  Database, 
  Zap, 
  ShieldCheck, 
  UserCheck, 
  Users, 
  Mail, 
  CheckSquare,
  Workflow
} from 'lucide-react';
import { cn } from '../lib/utils';

const agents = [
  { name: 'Orchestrator Agent', icon: Brain, status: 'active', color: 'text-blue-600', bg: 'bg-blue-50' },
  { name: 'HR Agent', icon: Users, status: 'idle', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { name: 'Task Agent', icon: CheckSquare, status: 'idle', color: 'text-amber-600', bg: 'bg-amber-50' },
  { name: 'Email Agent', icon: Mail, status: 'idle', color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { name: 'Risk Agent', icon: ShieldCheck, status: 'idle', color: 'text-rose-600', bg: 'bg-rose-50' },
  { name: 'Verifier Agent', icon: UserCheck, status: 'idle', color: 'text-sky-600', bg: 'bg-sky-50' },
];

export function AgentPanel() {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm h-full">
      <h3 className="text-lg font-bold mb-6 text-slate-800 flex items-center gap-2">
        <Workflow size={20} className="text-primary" />
        Active Agents
        <span className="px-2 py-0.5 bg-blue-100 text-primary text-[10px] font-bold uppercase rounded-full">Live</span>
      </h3>
      <div className="space-y-4">
        {agents.map((agent) => (
          <div key={agent.name} className="flex items-center justify-between p-3.5 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group">
            <div className="flex items-center gap-3">
              <div className={cn("p-2.5 rounded-lg transition-all group-hover:scale-110", agent.bg, agent.color)}>
                <agent.icon size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">{agent.name}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{agent.status}</p>
              </div>
            </div>
            <div className={cn(
              "w-2 h-2 rounded-full",
              agent.status === 'active' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-200"
            )} />
          </div>
        ))}
      </div>
      
      <div className="mt-8 p-4 bg-slate-50 rounded-xl border border-slate-100">
        <p className="text-xs text-slate-500 leading-relaxed italic font-medium">
          "FlowMind AI is currently monitoring enterprise workflows and security compliance."
        </p>
      </div>
    </div>
  );
}
