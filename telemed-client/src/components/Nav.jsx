import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Nav() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  function logout() {
    localStorage.removeItem('token');
    navigate('/login');
  }
  return (
    <nav className="bg-white shadow p-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/dashboard" className="font-semibold">TeleMed</Link>
          <Link to="/vitals" className="text-sm">Vitals</Link>
          <Link to="/documents" className="text-sm">Documents</Link>
          <Link to="/alerts" className="text-sm">Alerts</Link>
        </div>
        <div>
          {token ? <button onClick={logout} className="text-sm text-red-600">Logout</button> :
            <Link to="/login" className="text-sm">Login</Link>}
        </div>
      </div>
    </nav>
  );
}
