import React, { useEffect, useState } from 'react';
import { Users, CheckCircle2, ShieldAlert, Mail, Activity, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { db } from '../firebase';
import { collection, onSnapshot } from 'firebase/firestore';

export function StatsCards() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activePipelines: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });

  useEffect(() => {
    const unsubEmployees = onSnapshot(collection(db, "employees"), (snapshot) => {
      setStats(prev => ({ ...prev, totalEmployees: snapshot.size }));
    });
    const unsubTasks = onSnapshot(collection(db, "tasks"), (snapshot) => {
      const completed = snapshot.docs.filter(d => d.data().status === 'completed').length;
      const pending = snapshot.docs.filter(d => d.data().status === 'pending').length;
      setStats(prev => ({ ...prev, completedTasks: completed, pendingTasks: pending }));
    });
    const unsubPipelines = onSnapshot(collection(db, "pipeline_runs"), (snapshot) => {
      const active = snapshot.docs.filter(d => d.data().status === 'processing').length;
      setStats(prev => ({ ...prev, activePipelines: active }));
    });

    return () => {
      unsubEmployees();
      unsubTasks();
      unsubPipelines();
    };
  }, []);

  const statItems = [
    { label: 'Total Employees', value: stats.totalEmployees, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Pipelines', value: stats.activePipelines, icon: Activity, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Completed Tasks', value: stats.completedTasks, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Pending Tasks', value: stats.pendingTasks, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statItems.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <span className="text-slate-400 text-sm font-medium tracking-tight">+12%</span>
          </div>
          <div>
            <h3 className="text-slate-500 text-sm font-medium mb-1">{stat.label}</h3>
            <p className="text-2xl font-bold text-slate-900 tracking-tight">{stat.value}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
