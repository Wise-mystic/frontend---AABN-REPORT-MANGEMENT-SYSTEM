import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { authApi } from '@/lib/api';
import { setAccessToken } from '@/lib/api';
import { toast } from '@/components/ui/use-toast';

export default function Auth({ onAuthenticated }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [otp, setOtp] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [forgotStep, setForgotStep] = useState(1); // 1: request, 2: verify+reset

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const resp = await authApi.login({ email, password });
      const { access_token, user } = resp.data || {};
      if (access_token) setAccessToken(access_token);
      onAuthenticated(user);
      // navigation handled by AuthPage after onAuthenticated
      toast({ title: 'Logged in' });
    } catch (e) {
      toast({ title: 'Login failed', description: e.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const resp = await authApi.register({ name, email, password });
      const { access_token, user } = resp.data || {};
      if (access_token) setAccessToken(access_token);
      onAuthenticated(user);
      setMessage('Account created. Check email for verification (token shown in dev).');
      toast({ title: 'Account created' });
    } catch (e) {
      toast({ title: 'Register failed', description: e.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot(e) {
    e.preventDefault();
    if (!email) return toast({ title: 'Enter your email', variant: 'destructive' });
    setForgotOpen(true);
    setForgotStep(1);
    setOtp('');
    setNewPass('');
    setConfirmPass('');
  }

  async function sendOtp() {
    if (!email) return toast({ title: 'Enter your email', variant: 'destructive' });
    setLoading(true);
    try {
      await fetch('/api/auth/forgot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email }) });
      toast({ title: 'OTP sent', description: 'Check your email for a 6-digit code.' });
      setForgotStep(2);
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Failed to send OTP', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    if (!otp) return toast({ title: 'Enter the OTP code', variant: 'destructive' });
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ email, otp }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Invalid OTP');
      toast({ title: 'OTP verified' });
    } catch (e) {
      toast({ title: 'Invalid OTP', description: e.message || 'Try again', variant: 'destructive' });
    } finally { setLoading(false); }
  }

  async function resetWithOtp() {
    if (!otp || !newPass) return toast({ title: 'Fill all fields', variant: 'destructive' });
    if (newPass !== confirmPass) return toast({ title: 'Passwords do not match', variant: 'destructive' });
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ otp, password: newPass }) });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'Reset failed');
      toast({ title: 'Password reset', description: 'You can sign in with your new password.' });
      setForgotOpen(false);
      setMode('login');
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'Failed to reset password', variant: 'destructive' });
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-md mx-auto glass-effect rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold gradient-text">{mode === 'login' ? 'Sign in' : 'Create account'}</h2>
        <button
          type="button"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          className="text-sm text-yellow-300 hover:text-yellow-200"
        >
          {mode === 'login' ? 'New here? Register' : 'Have an account? Sign in'}
        </button>
      </div>

      {mode === 'login' ? (
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400"
            required
          />
          <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-yellow-500 to-green-600 text-black">
            {loading ? 'Signing in...' : 'Sign in'}
          </Button>
          <button type="button" onClick={handleForgot} className="text-sm text-yellow-300 hover:text-yellow-200">Forgot password?</button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4">
          <input
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400"
            required
          />
          <input
            type="password"
            placeholder="Password (min 8 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400"
            required
            minLength={8}
          />
          <Button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-yellow-500 to-green-600 text-black">
            {loading ? 'Creating...' : 'Create account'}
          </Button>
        </form>
      )}
      {message && <div className="mt-3 text-sm text-gray-300">{message}</div>}

      {forgotOpen && (
        <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/10">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-white">Reset password</h3>
            <button onClick={() => setForgotOpen(false)} className="text-gray-400 hover:text-white text-sm">Close</button>
          </div>
          {forgotStep === 1 ? (
            <div className="space-y-3">
              <div className="text-sm text-gray-300">We will email a 6‑digit OTP to {email || 'your email'}.</div>
              <Button onClick={sendOtp} disabled={loading} className="w-full bg-gradient-to-r from-yellow-500 to-green-600 text-black">
                {loading ? 'Sending...' : 'Send OTP'}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0,6))}
                placeholder="Enter 6-digit OTP"
                className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="New password"
                  className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400"
                />
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400"
                />
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={verifyOtp} variant="outline" className="bg-white/10 border-white/20 text-gray-200" disabled={loading}>Verify OTP</Button>
                <Button onClick={resetWithOtp} disabled={loading} className="bg-gradient-to-r from-yellow-500 to-green-600 text-black">{loading ? 'Resetting...' : 'Reset password'}</Button>
              </div>
              <div>
                <button type="button" onClick={sendOtp} className="text-xs text-gray-300 hover:text-white">Resend code</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


