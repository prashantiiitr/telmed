import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { verifyOtp } from '../services/auth';

export default function VerifyOtp() {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const email = sessionStorage.getItem('pending_email');

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await verifyOtp(email, otp);
      const token = res.data.token;
      localStorage.setItem('token', token);
      sessionStorage.removeItem('pending_email');
      // redirect to dashboard
      navigate('/');
    } catch (err) {
      alert(err?.response?.data?.error || 'Verify failed');
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-md mx-auto mt-24 p-6 bg-white rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Enter OTP</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="text-sm text-gray-500">An OTP was sent to <b>{email}</b></div>
        <input value={otp} onChange={e=>setOtp(e.target.value)} className="w-full p-2 border rounded" placeholder="123456" />
        <button disabled={loading} className="w-full bg-green-600 text-white p-2 rounded">{loading ? 'Verifying...' : 'Verify & Login'}</button>
      </form>
    </div>
  );
}
