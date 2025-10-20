import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestOtp } from '../services/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('patient');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await requestOtp(email, role);
      // save email+role to move to verify screen
      sessionStorage.setItem('pending_email', email);
      sessionStorage.setItem('pending_role', role);
      navigate('/verify-otp');
    } catch (err) {
      alert(err?.response?.data?.error || 'OTP request failed');
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-md mx-auto mt-24 p-6 bg-white rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Login / Request OTP</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <input value={email} onChange={e=>setEmail(e.target.value)} className="w-full p-2 border rounded" placeholder="you@example.com" />
        <select value={role} onChange={e=>setRole(e.target.value)} className="w-full p-2 border rounded">
          <option value="patient">Patient</option>
          <option value="doctor">Doctor</option>
        </select>
        <button disabled={loading} className="w-full bg-blue-600 text-white p-2 rounded">{loading ? 'Sending...' : 'Send OTP'}</button>
      </form>
    </div>
  );
}
