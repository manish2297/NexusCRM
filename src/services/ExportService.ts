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
      'Assigned Rep',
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
      escapeCSV(l.assignedToName || 'Unassigned'),
      escapeCSV((l.tags || []).join('; ')),
      escapeCSV(l.createdAt),
      escapeCSV(l.timeline.length),
    ]);

    return '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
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
   * Generate a modern, structured, print-ready HTML executive report
   */
  generateModernHTMLReport(leads: Lead[], tasks: CRMTask[]): string {
    const totalValue = leads.reduce((sum, l) => sum + l.value, 0);
    const wonLeads = leads.filter(l => l.status === 'Won');
    const wonValue = wonLeads.reduce((sum, l) => sum + l.value, 0);
    const winRate = leads.length > 0 ? Math.round((wonLeads.length / leads.length) * 100) : 0;
    const pendingTasks = tasks.filter(t => !t.completed).length;
    const exportedAt = new Date().toLocaleString();

    const esc = (s: string | number | undefined | null) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const statusBadge = (status: Lead['status']) => {
      const colors: Record<Lead['status'], string> = {
        New: '#0ea5e9',
        Contacted: '#f59e0b',
        Proposal: '#8b5cf6',
        Won: '#10b981',
        Lost: '#ef4444',
      };
      const c = colors[status] || '#64748b';
      return `<span class="badge" style="background:${c}20;color:${c};border:1px solid ${c}55">${esc(status)}</span>`;
    };

    const leadRows = leads
      .map(
        l => `<tr>
          <td><strong>${esc(l.name)}</strong><br><span class="sub">${esc(l.company)}</span></td>
          <td>${esc(l.email)}<br><span class="sub">${esc(l.phone)}</span></td>
          <td>${statusBadge(l.status)}</td>
          <td class="num">$${l.value.toLocaleString()}</td>
          <td>${esc(l.assignedToName || 'Unassigned')}</td>
          <td>${esc(l.nextFollowUp || '—')}</td>
        </tr>`
      )
      .join('');

    const taskRows = tasks
      .map(
        t => `<tr>
          <td><strong>${esc(t.leadName)}</strong></td>
          <td>${esc(t.description)}</td>
          <td><span class="badge">${esc(t.priority)}</span></td>
          <td>${esc(t.dueDate)}</td>
          <td>${t.completed ? '✅ Completed' : '🕒 Pending'}</td>
        </tr>`
      )
      .join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NexusCRM Executive Report</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; line-height: 1.5; }
    .container { max-width: 1040px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 32px; box-shadow: 0 4px 24px rgba(15,23,42,0.06); }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
    .brand span { color: #0284c7; }
    .meta { font-size: 12px; color: #64748b; text-align: right; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 32px; }
    .kpi { background: #f1f5f9; border-radius: 12px; padding: 16px; border: 1px solid #e2e8f0; }
    .kpi-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.8px; color: #64748b; font-weight: 700; }
    .kpi-val { font-size: 22px; font-weight: 800; color: #0f172a; margin-top: 4px; }
    h2 { font-size: 16px; font-weight: 700; margin: 24px 0 12px; color: #1e293b; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
    th { text-align: left; padding: 10px 12px; background: #f8fafc; color: #475569; font-size: 11px; text-transform: uppercase; letter-spacing: 0.6px; border-bottom: 2px solid #e2e8f0; }
    td { padding: 12px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
    .sub { font-size: 11px; color: #64748b; }
    .num { font-weight: 700; font-variant-numeric: tabular-nums; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    @media print { body { background: #fff; padding: 0; } .container { box-shadow: none; padding: 0; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand">Nexus<span>CRM</span> Executive Report</div>
      <div class="meta">Generated: ${esc(exportedAt)}</div>
    </div>
    <div class="kpis">
      <div class="kpi"><div class="kpi-label">Total Leads</div><div class="kpi-val">${leads.length}</div></div>
      <div class="kpi"><div class="kpi-label">Pipeline Value</div><div class="kpi-val">$${totalValue.toLocaleString()}</div></div>
      <div class="kpi"><div class="kpi-label">Won Revenue</div><div class="kpi-val">$${wonValue.toLocaleString()} (${winRate}%)</div></div>
      <div class="kpi"><div class="kpi-label">Pending Tasks</div><div class="kpi-val">${pendingTasks}</div></div>
    </div>
    <h2>Leads Pipeline (${leads.length})</h2>
    <table>
      <thead><tr><th>Lead</th><th>Contact</th><th>Status</th><th>Value</th><th>Assigned Rep</th><th>Follow-Up</th></tr></thead>
      <tbody>${leadRows || '<tr><td colspan="6">No leads recorded.</td></tr>'}</tbody>
    </table>
    <h2>Tasks (${tasks.length})</h2>
    <table>
      <thead><tr><th>Lead</th><th>Description</th><th>Priority</th><th>Due Date</th><th>Status</th></tr></thead>
      <tbody>${taskRows || '<tr><td colspan="5">No tasks recorded.</td></tr>'}</tbody>
    </table>
  </div>
</body>
</html>`;
  },

  /**
   * Export modern styled HTML report
   */
  async exportModernHTMLReport(leads: Lead[], tasks: CRMTask[]): Promise<boolean> {
    const html = this.generateModernHTMLReport(leads, tasks);
    const dateStr = new Date().toISOString().split('T')[0];
    return this.shareData(`NexusCRM_Report_${dateStr}.html`, html, 'text/html');
  }
};
