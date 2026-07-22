import React, { useState } from 'react';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import { ApiError } from '../../lib/api';

export const AdminLoginView: React.FC = () => {
  const { login } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not log in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-14 h-14 bg-brand-primary rounded-2xl flex items-center justify-center shadow-lg border border-emerald-400/30">
            <ShieldCheck className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-xl text-white">Studio Admin Portal</h1>
            <p className="text-xs text-gray-400 mt-1">Ludhiana Hair Studio — internal staff access</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wide">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full h-12 bg-gray-950 border border-white/15 focus:border-emerald-500 rounded-xl px-4 text-sm text-white outline-none"
              placeholder="admin@ludhianahairstudio.com"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-300 uppercase tracking-wide">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full h-12 bg-gray-950 border border-white/15 focus:border-emerald-500 rounded-xl px-4 text-sm text-white outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-xs text-red-400 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 rounded-xl bg-brand-primary hover:bg-brand-primary-light text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" />
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-2 border-t border-white/5 flex items-center gap-2 text-[11px] text-gray-500 justify-center">
          <Lock className="w-3.5 h-3.5" />
          <span>Restricted to authorized studio staff only.</span>
        </div>
      </div>
    </div>
  );
};
