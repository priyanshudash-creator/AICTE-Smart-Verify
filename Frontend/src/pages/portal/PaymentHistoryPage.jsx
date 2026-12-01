import React, { useMemo, useState } from 'react';
import { CreditCard, Search, Eye, CheckCircle2, ShieldAlert } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { ROLES } from '../../data/mockData';

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export default function PaymentHistoryPage() {
  const { currentUser } = useAuth();
  const { payments, simulatePayPending, settings } = useAppData();
  const { showToast } = useToast();

  const isInstAdmin = currentUser?.role === ROLES.INSTITUTION_ADMIN;
  const instId = currentUser?.institutionId || 'inst-1';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [receipt, setReceipt] = useState(null);

  const pageSize = settings?.pageSize || 6;

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (isInstAdmin && p.institutionId !== instId) return false;
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.paymentRef.toLowerCase().includes(q) ||
          p.applicationRef.toLowerCase().includes(q) ||
          p.transactionType.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [payments, isInstAdmin, instId, statusFilter, search]);

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-blue-900">
        <ShieldAlert className="h-4 w-4 text-[#2563EB] shrink-0 mt-0.5" />
        <span>
          <strong>Simulated Fee Ledger:</strong> No real payment gateway, bank API, or card/UPI credentials are collected or processed. All transactions shown are demo entries.
        </span>
      </div>

      {/* Filters */}
      <div className="sv-card bg-white border border-slate-200 rounded-xl p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by payment reference, application ref, or fee type..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300"
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
          >
            <option value="All">All Payment Statuses</option>
            <option value="Successful (Demo)">Successful (Demo)</option>
            <option value="Pending">Pending</option>
            <option value="Failed (Demo)">Failed (Demo)</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payment records match your filter"
          description="Try clearing search criteria."
        />
      ) : (
        <div className="sv-card bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Payment Reference</th>
                  <th className="px-5 py-3.5">Application Ref</th>
                  <th className="px-5 py-3.5">Transaction Type</th>
                  <th className="px-5 py-3.5">Payment Date</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginated.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#102A43]">
                      {pay.paymentRef}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-[#2563EB]">
                      {pay.applicationRef}
                    </td>
                    <td className="px-5 py-3.5 text-xs sm:text-sm text-[#334155]">
                      {pay.transactionType}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono text-slate-600">
                      {pay.paymentDate}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-[#102A43] tabular-nums">
                      {formatINR(pay.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={pay.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReceipt(pay)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-[#102A43] hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" /> Receipt
                        </button>
                        {isInstAdmin && pay.status !== 'Successful (Demo)' && (
                          <button
                            type="button"
                            onClick={() => {
                              simulatePayPending(pay.id);
                              showToast(
                                `Simulated demo payment completed for ${pay.applicationRef}.`,
                                'success'
                              );
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Simulate Pay
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-5 pb-4">
            <Pagination
              currentPage={page}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* Simulated Receipt Modal */}
      <Modal
        open={Boolean(receipt)}
        onClose={() => setReceipt(null)}
        title="Simulated Payment Receipt"
        subtitle="Prototype Demonstration Only — No Real Financial Transaction"
        maxWidth="max-w-md"
        footer={
          <button
            type="button"
            onClick={() => setReceipt(null)}
            className="px-4 py-2 rounded-lg bg-[#102A43] text-white text-xs font-semibold"
          >
            Close
          </button>
        }
      >
        {receipt && (
          <div className="space-y-3 text-xs bg-[#F5F7FA] border border-slate-200 rounded-xl p-4">
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Ref:</span>
              <span className="font-mono font-bold text-[#102A43]">{receipt.paymentRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Application Ref:</span>
              <span className="font-mono font-semibold text-[#2563EB]">{receipt.applicationRef}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Transaction Type:</span>
              <span className="font-medium text-[#102A43]">{receipt.transactionType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Mode:</span>
              <span>{receipt.paymentMode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date:</span>
              <span className="font-mono">{receipt.paymentDate}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-slate-200">
              <span className="font-semibold text-[#102A43]">Amount:</span>
              <span className="text-base font-bold font-mono text-[#102A43]">
                {formatINR(receipt.amount)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Status:</span>
              <StatusBadge status={receipt.status} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
