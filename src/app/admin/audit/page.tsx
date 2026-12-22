'use client';

import { useEffect, useState } from 'react';

interface AuditRow {
  id: string;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  reason: string | null;
  createdAt: string;
}

interface OutboxRow {
  id: string;
  eventType: string;
  status: string;
  attempts: number;
  createdAt: string;
}

export default function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [jobs, setJobs] = useState<OutboxRow[]>([]);

  async function load() {
    const r = await fetch('/api/v1/admin/audit');
    if (r.ok) {
      const d = await r.json();
      setLogs(d.audit_logs || []);
      setJobs(d.outbox_jobs || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function retryJob(id: string) {
    await fetch('/api/v1/admin/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ outbox_id: id }),
    });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="eyebrow">A12 · Nhật ký & Outbox</span>
        <h1 className="text-3xl mb-4">Audit Log & Hàng đợi thông báo</h1>
      </div>

      <section>
        <h2 className="text-xl mb-3">Outbox Jobs ({jobs.length})</h2>
        <div className="space-y-2">
          {jobs.length === 0 ? (
            <p className="text-sm">Chưa có job outbox.</p>
          ) : (
            jobs.map((j) => (
              <div key={j.id} className="rounded-lg border border-[#e0e5e8] bg-white p-4 flex items-center justify-between gap-3 text-sm">
                <div>
                  <strong className="font-mono text-xs">{j.eventType}</strong>
                  <span className="block text-xs text-[#5b6b79]">{new Date(j.createdAt).toLocaleString('vi-VN')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${j.status === 'processed' ? 'badge-success' : 'badge-warn'}`}>{j.status}</span>
                  {j.status !== 'processed' && (
                    <button type="button" onClick={() => retryJob(j.id)} className="btn-secondary !min-h-[30px] !py-1 !px-2.5 !text-xs">
                      Mark processed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section>
        <h2 className="text-xl mb-3">Audit Logs ({logs.length})</h2>
        <div className="space-y-2">
          {logs.map((l) => (
            <div key={l.id} className="rounded-lg border border-[#e0e5e8] bg-white p-3.5 text-xs flex flex-wrap justify-between gap-2">
              <div>
                <strong>{l.action}</strong> · {l.entityType}/{l.entityId?.slice(0, 8)}
                {l.reason && <span className="text-[#5b6b79]"> — {l.reason}</span>}
              </div>
              <span className="text-[#5b6b79]">{l.actorRole} · {new Date(l.createdAt).toLocaleString('vi-VN')}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
