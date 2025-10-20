import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { initSocket, getSocket } from '../services/socket';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);

  useEffect(()=>{
    load();
    const s = initSocket();
    s.on('connect', ()=> console.info('socket connected'));
    s.on('alert.created', (alert)=> {
      setAlerts(a => [alert, ...a]);
    });
    return ()=> {
      const sock = getSocket();
      if (sock) sock.off('alert.created');
    };
  }, []);

  async function load(){
    try {
      const res = await api.get('/api/alerts/me');
      setAlerts(res.data.alerts || []);
    } catch (e) { console.error(e); }
  }

  async function ack(id) {
    try {
      await api.post('/api/alerts/ack', { alertId: id });
      setAlerts(a => a.map(x => x._id === id ? {...x, acknowledged:true} : x));
    } catch (e) { alert('Ack failed'); }
  }

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-2">Alerts</h3>
      <div className="space-y-2">
        {alerts.map(al => (
          <div key={al._id} className="p-2 border rounded flex justify-between items-center">
            <div>
              <div className="font-medium">{al.metricLabel || al.metric} — {al.value}</div>
              <div className="text-xs text-gray-500">{new Date(al.createdAt).toLocaleString()}</div>
            </div>
            <div>
              {!al.acknowledged ? <button onClick={()=>ack(al._id)} className="px-3 py-1 bg-green-600 text-white rounded">Acknowledge</button> : <span className="text-sm text-gray-500">Acknowledged</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
