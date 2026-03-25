export type UserRole = 'admin' | 'employee';

export interface User {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  joiningDate: string;
  status: 'active' | 'onboarding' | 'offboarded';
  createdAt: string;
}

export interface Task {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  assignedAgent: string;
  deadline: string;
  status: 'pending' | 'completed';
  createdAt: string;
}

export interface PipelineStep {
  agent: string;
  action: string;
  result: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  timestamp: string;
}

export interface PipelineRun {
  id: string;
  employeeId: string;
  employeeName: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  steps: PipelineStep[];
  emailSent: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  pipelineId: string;
  agent: string;
  message: string;
  level: 'info' | 'warning' | 'error' | 'success';
  timestamp: string;
}

export interface Stats {
  totalEmployees: number;
  activePipelines: number;
  completedTasks: number;
  pendingTasks: number;
}
