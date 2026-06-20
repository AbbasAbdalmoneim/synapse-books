import { useState } from 'react';
import { Activity, Cpu, Server, Wifi, Clock, AlertTriangle, CheckCircle, TrendingUp, HardDrive, Database } from 'lucide-react';

function formatUptime(seconds) {
  if (!seconds) return '—';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  parts.push(`${m}m`);
  return parts.join(' ');
}

const AdminSystemHealthTab = ({ healthData, traffic, logs }) => {
  const [visibleLogs, setVisibleLogs] = useState(10);

  const exportLogs = () => {
    if (!logs || logs.length === 0) return;
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `synapse-logs-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {healthData.services.map((service, idx) => {
          const Icon = service.icon;
          return (
            <div key={idx} className="bg-bg2 p-6 rounded-3xl border border-border shadow-sm group hover:border-purple-500/20 transition-all">
              <div className="flex items-center justify-between mb-6">
                <div className={`w-12 h-12 rounded-2xl ${service.bg} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${service.color}`} />
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                  service.status === 'Healthy' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'
                }`}>
                  {service.status}
                </span>
              </div>
              <h4 className="text-lg font-bold text-text mb-4">{service.name}</h4>
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold text-text3">
                  <span>Response Time</span>
                  <span className="text-text font-mono">{service.latency || '—'}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-bg2 rounded-2xl md:rounded-[40px] border border-border overflow-hidden shadow-sm">
          <div className="p-4 md:p-6 lg:p-8 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-6 h-6 text-purple-600" />
              <h3 className="text-xl font-display font-bold text-text">Recent System Events</h3>
            </div>
            <button onClick={exportLogs} className="text-xs font-bold text-purple-600 border border-purple-500/20 px-4 py-2 rounded-xl hover:bg-purple-500/10 transition-all">
              Export Logs
            </button>
          </div>
          <div className="p-6">
            <div className="space-y-2">
              {(logs || []).slice(0, visibleLogs).map((log) => (
                <div key={log.id} className="flex items-center gap-4 p-4 hover:bg-bg/50 rounded-2xl transition-all border border-transparent hover:border-border group">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    log.type === 'success' ? 'bg-green-500' : log.type === 'warning' ? 'bg-orange-500' : 'bg-red-500'
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-text group-hover:text-purple-600 transition-colors">{log.event}</p>
                    <p className="text-[10px] text-text3 uppercase font-bold tracking-widest">{log.service}</p>
                  </div>
                  <span className="text-xs text-text3 font-medium font-mono">{log.time}</span>
                  {log.type !== 'success' && <AlertTriangle className="w-4 h-4 text-orange-500 animate-pulse" />}
                </div>
              ))}
            </div>
            {visibleLogs < (logs || []).length && (
              <button onClick={() => setVisibleLogs(v => v + 20)} className="w-full mt-4 py-3 text-sm font-bold text-purple-600 border border-purple-500/20 rounded-xl hover:bg-purple-500/10 transition-all">
                Load More ({logs.length - visibleLogs} remaining)
              </button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-bg2 p-4 md:p-6 lg:p-8 rounded-2xl md:rounded-[40px] border border-border shadow-sm">
            <h4 className="text-lg font-display font-bold text-text mb-6">Real-time Traffic</h4>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-2xl font-black text-text">{(traffic.requestsPerMin || 0).toLocaleString()}</p>
                  <p className="text-[10px] text-text3 uppercase font-bold tracking-widest">Requests/min</p>
                </div>
                <Activity className="w-10 h-10 text-blue-500/20" />
              </div>
              <div className="h-24 w-full flex items-end gap-1 px-1">
                {[40, 70, 45, 90, 65, 80, 55, 75, 40, 85].map((h, i) => (
                  <div key={i} className="flex-1 bg-blue-500/20 rounded-t-sm hover:bg-blue-500 transition-all" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-600 to-accent p-4 md:p-6 lg:p-8 rounded-2xl md:rounded-[40px] text-white shadow-lg shadow-purple-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
            <h4 className="text-lg font-bold mb-2 relative z-10">Uptime Score</h4>
            <p className="text-4xl font-black mb-4 relative z-10">{healthData.uptime ? formatUptime(healthData.uptime) : '—'}</p>
            <p className="text-xs font-medium text-white/80 relative z-10">Since last server start.</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSystemHealthTab;
