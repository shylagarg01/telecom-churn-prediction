import React, { useState } from 'react';
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { AuthLayout } from './AuthLayout';

export const ForgotPasswordView: React.FC = () => {
  const { setAuthView, setResetToken } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please provide your account email.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.forgotPassword(email.trim());
      setSuccessMessage(res.message);
      if (res.reset_token) {
        setGeneratedToken(res.reset_token);
        setResetToken(res.reset_token);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email to receive recovery instructions and access token"
    >
      {successMessage ? (
        <div className="space-y-5 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-white">Reset Instructions Dispatched</h3>
            <p className="text-xs text-[#94A3B8] leading-relaxed">
              If an account with <strong className="text-white">{email}</strong> exists, verification instructions have been processed.
            </p>
          </div>

          {generatedToken && (
            <div className="p-3.5 rounded-xl bg-[#0D131F] border border-[#1E293B] text-left space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-bold block">
                Development Evaluation Token
              </span>
              <p className="text-[11px] font-mono text-[#94A3B8] break-all bg-[#0A0E17] p-2 rounded border border-[#1E293B]">
                {generatedToken}
              </p>
              <button
                type="button"
                onClick={() => setAuthView('reset-password')}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 mt-2"
              >
                Proceed to Reset Password <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAuthView('login')}
            className="w-full py-2.5 px-4 bg-[#162032] hover:bg-[#1E293B] text-white text-xs font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#94A3B8] mb-1.5">
              Account Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-[#0D131F] border border-[#1E293B] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-[#64748B] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Generating Token...</span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" /> Send Password Reset Token
              </>
            )}
          </button>

          <div className="pt-3 text-center">
            <button
              type="button"
              onClick={() => setAuthView('login')}
              className="text-xs text-[#94A3B8] hover:text-white inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Return to Login
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};
