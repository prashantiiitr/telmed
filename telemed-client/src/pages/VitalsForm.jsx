import React, { useState } from 'react';
import api from '../services/api';

export default function VitalsForm() {
  const [vitals, setVitals] = useState({
    temperature: '', heartRate: '', systolic: '', diastolic: '', bloodSugar: '', weight: ''
  });
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { vitals: {
        temperature: Number(vitals.temperature),
        heartRate: Number(vitals.heartRate),
        systolic: Number(vitals.systolic),
        diastolic: Number(vitals.diastolic),
        bloodSugar: Number(vitals.bloodSugar),
        weight: Number(vitals.weight)
      }};
      const res = await api.post('/api/vitals', payload);
      alert('Vitals saved');
    } catch (err) {
      alert('Failed: ' + (err?.response?.data?.error || err.message));
    } finally { setLoading(false); }
  }

  function onChange(e) {
    setVitals(v => ({ ...v, [e.target.name]: e.target.value }));
  }

  return (
    <form onSubmit={submit} className="bg-white p-4 rounded shadow space-y-3">
      <h3 className="font-semibold">Submit Vitals</h3>
      <div className="grid grid-cols-2 gap-2">
        <input name="temperature" value={vitals.temperature} onChange={onChange} placeholder="Temperature" className="p-2 border rounded"/>
        <input name="heartRate" value={vitals.heartRate} onChange={onChange} placeholder="Heart Rate" className="p-2 border rounded"/>
        <input name="systolic" value={vitals.systolic} onChange={onChange} placeholder="Systolic" className="p-2 border rounded"/>
        <input name="diastolic" value={vitals.diastolic} onChange={onChange} placeholder="Diastolic" className="p-2 border rounded"/>
        <input name="bloodSugar" value={vitals.bloodSugar} onChange={onChange} placeholder="Blood Sugar" className="p-2 border rounded"/>
        <input name="weight" value={vitals.weight} onChange={onChange} placeholder="Weight" className="p-2 border rounded"/>
      </div>
      <button disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">{loading ? 'Saving...' : 'Save Vitals'}</button>
    </form>
  );
}
