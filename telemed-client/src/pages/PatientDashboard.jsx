import React from 'react';
import VitalsForm from './VitalsForm';
import Documents from './Documents';

export default function PatientDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Patient Dashboard</h1>
      <VitalsForm />
      <Documents />
    </div>
  );
}
