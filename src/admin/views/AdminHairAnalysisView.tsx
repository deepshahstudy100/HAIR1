import React, { useEffect, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { api } from '../../lib/api';

interface HairAnalysis {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  score: number;
  level: string;
  formData: Record<string, unknown>;
  createdAt: string;
}

export const AdminHairAnalysisView: React.FC = () => {
  const [items, setItems] = useState<HairAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<HairAnalysis | null>(null);

  useEffect(() => {
    api
      .get<{ items: HairAnalysis[] }>('/admin/hair-analysis')
      .then((res) => setItems(res.items))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Hair Analysis Leads</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Submissions from the AI hair analysis questionnaire.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 text-sm text-gray-500 dark:text-gray-400">No submissions yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  <th className="px-5 py-3 font-bold">Name</th>
                  <th className="px-5 py-3 font-bold">Contact</th>
                  <th className="px-5 py-3 font-bold">Score</th>
                  <th className="px-5 py-3 font-bold">Level</th>
                  <th className="px-5 py-3 font-bold">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => setSelected(item)}
                    className="border-b border-gray-50 dark:border-gray-850 last:border-0 hover:bg-gray-50/60 dark:hover:bg-gray-800/40 cursor-pointer"
                  >
                    <td className="px-5 py-3 font-semibold text-gray-900 dark:text-white">{item.fullName}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs">
                      {item.phone} · {item.email}
                    </td>
                    <td className="px-5 py-3 font-bold text-brand-primary">{item.score}/100</td>
                    <td className="px-5 py-3 text-gray-700 dark:text-gray-300">{item.level}</td>
                    <td className="px-5 py-3 text-gray-500 text-xs">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative z-10 w-full max-w-2xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white">
                {selected.fullName} — Score {selected.score}/100 ({selected.level})
              </h3>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto text-sm">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(selected.formData)
                  .filter(([key]) => key !== 'images')
                  .map(([key, value]) => (
                    <div key={key} className="p-3 bg-gray-50 dark:bg-gray-950 rounded-xl">
                      <dt className="text-[10px] font-bold uppercase tracking-wide text-gray-400">{key}</dt>
                      <dd className="text-gray-800 dark:text-gray-200 break-words">
                        {Array.isArray(value) ? value.join(', ') : String(value)}
                      </dd>
                    </div>
                  ))}
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
