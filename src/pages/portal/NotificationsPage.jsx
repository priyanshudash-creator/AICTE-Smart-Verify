import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, Trash2, Check, Search } from 'lucide-react';
import EmptyState from '../../components/common/EmptyState';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = ['All', 'Unread', 'Application', 'Deficiency', 'Document', 'Deadline'];

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, deleteNotification } =
    useAppData();
  const { showToast } = useToast();

  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'Unread' && n.read) return false;
      if (filter !== 'All' && filter !== 'Unread' && n.category !== filter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [notifications, filter, search]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#102A43] sv-text-primary">Notification Centre</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {unreadCount} unread alert{unreadCount === 1 ? '' : 's'} across simulated institutional workflows
          </p>
        </div>

        <button
          type="button"
          disabled={unreadCount === 0}
          onClick={() => {
            markAllNotificationsRead();
            showToast('All notifications marked as read.', 'info');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#102A43] text-white text-xs font-semibold hover:bg-[#1E3A5F] disabled:opacity-40"
        >
          <CheckCheck className="h-4 w-4" /> Mark All as Read
        </button>
      </div>

      {/* Filters & Search */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                filter === cat
                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300"
          />
        </div>
      </div>

      {/* Notifications List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications in this view"
          description="You are all caught up, or no notifications match your active filter."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`sv-card rounded-xl border p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                n.read
                  ? 'bg-white border-slate-200'
                  : 'bg-blue-50/40 border-blue-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-1.5 h-2.5 w-2.5 rounded-full shrink-0 ${
                    n.read ? 'bg-slate-300' : 'bg-[#2563EB]'
                  }`}
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#102A43]">{n.title}</h3>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                      {n.category}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#334155] mt-1">{n.message}</p>
                  <p className="text-[11px] text-slate-400 font-mono mt-1">{n.timestamp}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      showToast('Marked as read.', 'info');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-blue-200 bg-white text-[#2563EB] text-xs font-semibold hover:bg-blue-50"
                  >
                    <Check className="h-3.5 w-3.5" /> Mark Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    deleteNotification(n.id);
                    showToast('Notification deleted.', 'info');
                  }}
                  className="p-2 rounded-lg text-slate-400 hover:text-[#DC2626] hover:bg-red-50 transition-colors"
                  aria-label="Delete notification"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
