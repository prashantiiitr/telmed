import React, { useState, useEffect } from 'react';
import api from '../services/api';

export default function Documents() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(()=>{ fetchDocs(); }, []);

  async function fetchDocs(){
    try {
      const res = await api.get('/api/documents/me');
      setFiles(res.data.documents || []);
    } catch (e) {
      console.error(e);
    }
  }

  async function onFile(e) {
    const f = e.target.files[0];
    if (!f) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', f);
    try {
      const res = await api.post('/api/documents/upload', fd, { headers: { 'Content-Type': 'multipart/form-data'}});
      alert('Uploaded');
      fetchDocs();
    } catch (err) {
      alert('Upload failed');
    } finally { setUploading(false); }
  }

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-2">Medical Documents</h3>
      <input type="file" onChange={onFile} />
      <div className="mt-3 space-y-2">
        {files.map(f => (
          <div key={f._id} className="p-2 border rounded">
            <a href={f.url} target="_blank" rel="noreferrer" className="text-blue-600">{f.originalName || f.publicId || f.url}</a>
            <div className="text-sm text-gray-500">{f.createdAt}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
