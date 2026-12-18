import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Lead, CRMTask } from '@/constants/DummyData';

export const ExportService = {
  /**
   * Format leads list into a RFC-compliant CSV string
   */
  generateLeadsCSV(leads: Lead[]): string {
    const headers = [
      'Lead ID',
      'Name',
      'Company',
      'Email',
      'Phone',
      'Status',
      'Deal Value ($)',
      'Acquisition Source',
      'Next Follow-Up',
      'Tags',
      'Created Date',
      'Total Timeline Touchpoints',
    ];

    const escapeCSV = (str: string | number | undefined | null) => {
      if (str === undefined || str === null) return '""';
      const clean = String(str).replace(/"/g, '""');
      return `"${clean}"`;
    };

    const rows = leads.map(l => [
      escapeCSV(l.id),
      escapeCSV(l.name),
      escapeCSV(l.company),
      escapeCSV(l.email),
      escapeCSV(l.phone),
      escapeCSV(l.status),
      escapeCSV(l.value),
      escapeCSV(l.source),
      escapeCSV(l.nextFollowUp || 'None'),
      escapeCSV((l.tags || []).join('; ')),
      escapeCSV(l.createdAt),
      escapeCSV(l.timeline.length),
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  },

  /**
   * Format tasks list into a CSV string
   */
  generateTasksCSV(tasks: CRMTask[]): string {
    const headers = ['Task ID', 'Lead ID', 'Lead Name', 'Description', 'Priority', 'Due Date', 'Status'];

    const escapeCSV = (str: string | number | undefined | null) => {
      if (str === undefined || str === null) return '""';
      const clean = String(str).replace(/"/g, '""');
      return `"${clean}"`;
    };

    const rows = tasks.map(t => [
      escapeCSV(t.id),
      escapeCSV(t.leadId),
      escapeCSV(t.leadName),
      escapeCSV(t.description),
      escapeCSV(t.priority),
      escapeCSV(t.dueDate),
      escapeCSV(t.completed ? 'Completed' : 'Pending'),
    ]);

    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  },

  /**
   * Share file natively on iOS/Android or trigger browser download on Web
   */
  async shareData(filename: string, content: string, mimeType: string = 'text/csv'): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        // Web download fallback
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return true;
      }

      // Native mobile file export and share using Expo SDK 56 File API
      const file = new File(Paths.cache, filename);
      file.write(content);
      const fileUri = file.uri;

      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        console.warn('[ExportService] Sharing is not available on this device');
        return false;
      }

      await Sharing.shareAsync(fileUri, {
        mimeType,
        dialogTitle: `Export NexusCRM: ${filename}`,
        UTI: mimeType === 'application/json' ? 'public.json' : 'public.comma-separated-values-text',
      });

      return true;
    } catch (error) {
      console.error('[ExportService] Failed to export data:', error);
      return false;
    }
  },

  /**
   * Quick export of leads pipeline to CSV
   */
  async exportLeadsPipeline(leads: Lead[]): Promise<boolean> {
    const csvData = this.generateLeadsCSV(leads);
    const dateStr = new Date().toISOString().split('T')[0];
    return this.shareData(`NexusCRM_Leads_${dateStr}.csv`, csvData, 'text/csv');
  },

  /**
   * Complete CRM JSON backup export
   */
  async exportCompleteBackup(leads: Lead[], tasks: CRMTask[]): Promise<boolean> {
    const backup = {
      app: 'NexusCRM',
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      leadsCount: leads.length,
      tasksCount: tasks.length,
      leads,
      tasks,
    };

    const jsonString = JSON.stringify(backup, null, 2);
    const dateStr = new Date().toISOString().split('T')[0];
    return this.shareData(`NexusCRM_Backup_${dateStr}.json`, jsonString, 'application/json');
  },

  /**
   * Generate a modern, structured HTML executive report
   */
  generateModernHTMLReport(leads: Lead[], tasks: CRMTask[]): string {
    const totalRevenue = leads.filter(l => l.status === 'Won').reduce((s, l) => s + l.value, 0);
    const activeValue = leads.filter(l => l.status !== 'Won' && l.status !== 'Lost').reduce((s, l) => s + l.value, 0);
    const wonCount = leads.filter(l => l.status === 'Won').length;
    const winRate = leads.length > 0 ? Math.round((wonCount / leads.length) * 100) : 0;
    const completedTasks = tasks.filter(t => t.completed).length;

    const leadRows = leads.map(l => `
      <tr>
        <td><strong>${l.name}</strong><br/><span class="sub">${l.company || '—'}</span></td>
        <td><span class="badge status-${l.status.toLowerCase()}">${l.status}</span></td>
        <td>$${l.value.toLocaleString()}</td>
        <td>${l.assignedToName || 'Unassigned'}</td>
        <td>${l.nextFollowUp || '—'}</td>
      </tr>
    `).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NexusCRM Executive Report</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 32px; }
    .container { max-width: 960px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 24px; }
    .header h1 { margin: 0; font-size: 24px; color: #38bdf8; }
    .sub { color: #94a3b8; font-size: 12px; }
    .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 28px; }
    .kpi { background: #1e293b; border: 1px solid #334155; border-radius: 12px; padding: 16px; }
    .kpi-label { font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
    .kpi-val { font-size: 22px; font-weight: 700; margin-top: 6px; color: #f8fafc; }
    table { width: 100%; border-collapse: collapse; background: #1e293b; border-radius: 12px; overflow: hidden; }
    th, td { text-align: left; padding: 12px 16px; border-bottom: 1px solid #334155; font-size: 14px; }
    th { background: #0f172a; color: #94a3b8; font-size: 12px; text-transform: uppercase; }
    .badge { padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .status-won { background: rgba(16,185,129,0.15); color: #34d399; }
    .status-lost { background: rgba(239,68,68,0.15); color: #f87171; }
    .status-new { background: rgba(56,189,248,0.15); color: #38bdf8; }
    .status-contacted { background: rgba(245,158,11,0.15); color: #fbbf24; }
    .status-proposal { background: rgba(167,139,250,0.15); color: #a78bfa; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <h1>NexusCRM Executive Report</h1>
        <div class="sub">Generated on ${new Date().toLocaleDateString()}</div>
      </div>
      <div class="sub">${leads.length} Leads • ${completedTasks}/${tasks.length} Tasks Done</div>
    </div>
    <div class="kpis">
      <div class="kpi"><div class="kpi-label">Won Revenue</div><div class="kpi-val">$${totalRevenue.toLocaleString()}</div></div>
      <div class="kpi"><div class="kpi-label">Active Pipeline</div><div class="kpi-val">$${activeValue.toLocaleString()}</div></div>
      <div class="kpi"><div class="kpi-label">Win Rate</div><div class="kpi-val">${winRate}%</div></div>
      <div class="kpi"><div class="kpi-label">Total Leads</div><div class="kpi-val">${leads.length}</div></div>
    </div>
    <table>
      <thead>
        <tr><th>Lead / Company</th><th>Stage</th><th>Value</th><th>Assigned Rep</th><th>Follow-Up</th></tr>
      </thead>
      <tbody>${leadRows || '<tr><td colspan="5" style="text-align:center;color:#94a3b8;">No leads recorded yet.</td></tr>'}</tbody>
    </table>
  </div>
</body>
</html>`;
  },

  /**
   * Export modern structured HTML report
   */
  async exportModernReport(leads: Lead[], tasks: CRMTask[]): Promise<boolean> {
    const html = this.generateModernHTMLReport(leads, tasks);
    const dateStr = new Date().toISOString().split('T')[0];
    return this.shareData(`NexusCRM_Report_${dateStr}.html`, html, 'text/html');
  }
};
