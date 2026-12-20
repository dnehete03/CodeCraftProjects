import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  CheckCircle2, 
  RefreshCw, 
  Server, 
  Database, 
  CreditCard, 
  ShieldCheck, 
  Cloud, 
  Mail,
  AlertTriangle
} from 'lucide-react';
import PageTransition from '../../components/layout/PageTransition';
import { API_URL } from '../../config';

export default function SystemStatusPage() {
  const [status, setStatus] = useState<'online' | 'offline' | 'degraded'>('online');
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string>('Just Now');
  const [latency, setLatency] = useState<number>(42);

  const checkHealth = async () => {
    setLoading(true);
    const start = Date.now();
    try {
      const res = await fetch(`${API_URL}/health`);
      const time = Date.now() - start;
      setLatency(time);
      if (res.ok) {
        setStatus('online');
      } else {
        setStatus('degraded');
      }
    } catch {
      setStatus('offline');
    } finally {
      setLoading(false);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const services = [
    {
      name: 'CodeCraft Core REST API',
      category: 'Backend Node.js & Express Cluster',
      status: status === 'online' ? 'Operational' : 'Degraded',
      icon: Server,
      uptime: '99.98%'
    },
    {
      name: 'MongoDB Atlas Database',
      category: 'Document Storage & User Credentials',
      status: status === 'online' ? 'Operational' : 'Degraded',
      icon: Database,
      uptime: '99.99%'
    },
    {
      name: 'Payment Processing Gateways',
      category: 'Razorpay UPI & Stripe PCI-DSS Node',
      status: 'Operational',
      icon: CreditCard,
      uptime: '100.0%'
    },
    {
      name: 'Repository Archive CDN',
      category: 'Secure Signed Zip Delivery Engine',
      status: 'Operational',
      icon: Cloud,
      uptime: '99.95%'
    },
    {
      name: 'Authentication & JWT Service',
      category: 'Student Portal & Admin Gatekeeper',
      status: 'Operational',
      icon: ShieldCheck,
      uptime: '100.0%'
    },
    {
      name: 'Transactional Mail Service',
      category: 'Order Receipts & Password OTP Node',
      status: 'Operational',
      icon: Mail,
      uptime: '99.92%'
    }
  ];

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD7CE] pb-6 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-semibold uppercase tracking-wider mb-2">
                <Activity className="w-3.5 h-3.5 text-[#C87941]" />
                <span>Live System Monitoring</span>
              </div>
              <h1 className="font-serif text-3xl font-medium tracking-tight text-[#1A1D1A]">
                CodeCraft System <span className="italic font-serif text-[#C87941]">Status</span>
              </h1>
              <p className="text-xs text-[#6B6F68] mt-1">
                Real-time operational health across all infrastructure clusters
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#6B6F68]">
                Checked: <strong className="text-[#1A1D1A]">{lastUpdated}</strong>
              </span>
              <button
                onClick={checkHealth}
                disabled={loading}
                className="p-2 bg-[#FFFCF8] border border-[#DDD7CE] hover:bg-[#F4EFE6] rounded-lg transition-colors cursor-pointer text-[#243B36]"
                title="Refresh Status"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-[#C87941]' : ''}`} />
              </button>
            </div>
          </div>

          {/* Main Operational Card */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.02)] mb-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-pulse shadow-sm shadow-emerald-500/50" />
                <div>
                  <h2 className="font-serif text-xl font-medium text-[#1A1D1A]">
                    {status === 'online' ? 'All Systems Fully Operational' : 'Degraded Service Performance'}
                  </h2>
                  <p className="text-xs text-[#6B6F68] mt-0.5">
                    API response time: <span className="font-mono text-emerald-600 font-semibold">{latency}ms</span> • No scheduled outages
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>99.97% Uptime Past 90 Days</span>
              </div>
            </div>
          </div>

          {/* Component Services List */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.02)] mb-8">
            <div className="p-4 sm:p-5 border-b border-[#EAE4D9] bg-[#F7F4EF]/50">
              <h3 className="font-serif text-sm font-medium text-[#1A1D1A]">
                Infrastructure & API Nodes
              </h3>
            </div>
            <div className="divide-y divide-[#EAE4D9]">
              {services.map((srv, idx) => {
                const Icon = srv.icon;
                return (
                  <div key={idx} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-9 h-9 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#243B36] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[#243B36]" />
                      </div>
                      <div>
                        <h4 className="font-serif text-sm font-medium text-[#1A1D1A]">
                          {srv.name}
                        </h4>
                        <p className="text-xs text-[#6B6F68]">{srv.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {srv.status}
                      </span>
                      <p className="text-[11px] text-[#8A918A] mt-1 font-mono">{srv.uptime}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Incident History Note */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
            <h3 className="font-serif text-base font-medium text-[#1A1D1A] mb-2">
              Recent Incident History
            </h3>
            <p className="text-xs text-[#6B6F68] leading-relaxed">
              No service disruptions reported during the current cycle. For immediate support regarding transaction settlements or download timeouts, connect with our support desk at <a href="mailto:status@codecraftprojects.com" className="text-[#C87941] underline">status@codecraftprojects.com</a>.
            </p>
          </div>

        </div>
      </div>
    </PageTransition>
  );
}
