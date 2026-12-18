export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  type: 'call' | 'email' | 'meeting' | 'note' | 'status_change';
  description: string;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: 'New' | 'Contacted' | 'Proposal' | 'Won' | 'Lost';
  value: number;
  source: string;
  notes: string;
  timeline: TimelineEvent[];
  createdAt: string;
  nextFollowUp?: string; // YYYY-MM-DD
  tags?: string[];
  assignedTo?: string; // UserAccount.id
  assignedToName?: string;
}

export interface CRMSettings {
  currency: '$' | '€' | '£' | '₹';
  userName: string;
  userEmail: string;
  userRole: string;
  salesQuota: number;
  notificationsEnabled: boolean;
  biometricsEnabled: boolean;
}

export const DEFAULT_SETTINGS: CRMSettings = {
  currency: '$',
  userName: 'User Profile',
  userEmail: '',
  userRole: 'Account Executive',
  salesQuota: 100000,
  notificationsEnabled: true,
  biometricsEnabled: false,
};

export interface CRMTask {
  id: string;
  leadId: string;
  leadName: string;
  description: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  completed: boolean;
  assignedTo?: string;
}

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-101',
    name: 'Elena Rostova',
    email: 'elena.rostova@vanguardtech.io',
    phone: '+1 (415) 890-2341',
    company: 'Vanguard Tech',
    status: 'Proposal',
    value: 48500,
    source: 'Website',
    notes: 'Interested in enterprise annual plan for 45 seats.',
    createdAt: '2026-12-01',
    nextFollowUp: new Date().toISOString().split('T')[0],
    tags: ['Enterprise', 'Q4'],
    assignedTo: 'acc-admin',
    assignedToName: 'Morgan Brooks',
    timeline: [
      {
        id: 'tl-1',
        date: '2026-12-01 10:30',
        title: 'Inbound Demo Request',
        type: 'email',
        description: 'Requested pricing breakdown and SOC2 compliance docs.',
      },
      {
        id: 'tl-2',
        date: '2026-12-05 14:15',
        title: 'Discovery Call Completed',
        type: 'call',
        description: 'Confirmed budget approval and technical requirements.',
      },
    ],
  },
  {
    id: 'lead-102',
    name: 'Marcus Vance',
    email: 'm.vance@apexlogistics.com',
    phone: '+1 (312) 555-0198',
    company: 'Apex Logistics',
    status: 'Won',
    value: 72000,
    source: 'Referral',
    notes: 'Signed 12-month contract. Onboarding scheduled.',
    createdAt: '2026-11-18',
    tags: ['Logistics', 'VIP'],
    assignedTo: 'acc-owner',
    assignedToName: 'Alexander Vance',
    timeline: [
      {
        id: 'tl-3',
        date: '2026-11-28 16:00',
        title: 'Contract Signed',
        type: 'status_change',
        description: 'Deal closed won for $72,000 ARR.',
      },
    ],
  },
  {
    id: 'lead-103',
    name: 'Priya Nair',
    email: 'priya@luminahealth.co',
    phone: '+1 (650) 442-8810',
    company: 'Lumina Health',
    status: 'Contacted',
    value: 29000,
    source: 'LinkedIn',
    notes: 'Follow up with HIPAA security whitepaper.',
    createdAt: '2026-12-10',
    nextFollowUp: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    tags: ['Healthcare'],
    assignedTo: 'acc-staff',
    assignedToName: 'Taylor Reed',
    timeline: [
      {
        id: 'tl-4',
        date: '2026-12-11 11:00',
        title: 'Intro Call',
        type: 'call',
        description: 'Spoke with Priya; she will review with IT team.',
      },
    ],
  },
  {
    id: 'lead-104',
    name: 'Daniel Kim',
    email: 'dkim@orbitalstudio.dev',
    phone: '+1 (206) 774-1120',
    company: 'Orbital Studio',
    status: 'New',
    value: 15500,
    source: 'Conference',
    notes: 'Met at SaaS Summit booth.',
    createdAt: '2026-12-15',
    nextFollowUp: new Date().toISOString().split('T')[0],
    tags: ['SMB'],
    assignedTo: 'acc-staff',
    assignedToName: 'Taylor Reed',
    timeline: [],
  },
];

export const INITIAL_TASKS: CRMTask[] = [
  {
    id: 'task-101',
    leadId: 'lead-101',
    leadName: 'Elena Rostova',
    description: 'Send final redlined enterprise MSA',
    priority: 'High',
    dueDate: new Date().toISOString().split('T')[0],
    completed: false,
    assignedTo: 'acc-admin',
  },
  {
    id: 'task-102',
    leadId: 'lead-103',
    leadName: 'Priya Nair',
    description: 'Share HIPAA compliance & security overview',
    priority: 'Medium',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    completed: false,
    assignedTo: 'acc-staff',
  },
  {
    id: 'task-103',
    leadId: 'lead-102',
    leadName: 'Marcus Vance',
    description: 'Schedule kickoff call with Customer Success',
    priority: 'Low',
    dueDate: new Date().toISOString().split('T')[0],
    completed: true,
    assignedTo: 'acc-owner',
  },
];
