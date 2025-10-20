import React from 'react';
import Alerts from './Alerts';

export default function DoctorDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Doctor Dashboard</h1>
      <Alerts />
    </div>
  );
}
