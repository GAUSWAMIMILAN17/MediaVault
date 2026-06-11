import React, { useState, useRef } from 'react';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function UploadForm({ onUploadSuccess }) {
  const { addToast } = useToast();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const inputRef = useRef(null);

  const acceptFile = (f) => {
    if (!f || !f.type.startsWith('image/')) {
      addToast('Please select a valid image file.', 'error');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      addToast('File must be under 10MB.', 'error');
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files[0]);
  };

  const handleFileChange = (e) => acceptFile(e.target.files[0]);

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setProgress(0);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(0);
    const formData = new FormData();
    formData.append('image', file);
    try {
      await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          setProgress(Math.round((e.loaded / e.total) * 100));
        }
      });
      addToast('Image uploaded successfully.', 'success');
      clearFile();
      onUploadSuccess?.();
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed. Please try again.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card p-6">
      <h2 className="text-base font-semibold text-white mb-4">Upload Image</h2>

      {!preview ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`
            relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200
            ${dragging
              ? 'border-vault-500 bg-vault-500/10'
              : 'border-slate-700 hover:border-vault-600/60 hover:bg-vault-600/5'
            }
          `}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="text-4xl mb-3">📁</div>
          <p className="text-sm font-medium text-slate-300">
            Drop an image here, or <span className="text-vault-400">browse</span>
          </p>
          <p className="text-xs text-slate-600 mt-1">JPEG, PNG, GIF, WebP, SVG — up to 10MB</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden bg-slate-800 border border-slate-700">
            <img
              src={preview}
              alt="Preview"
              className="w-full max-h-64 object-contain"
            />
            <button
              onClick={clearFile}
              className="absolute top-2 right-2 w-8 h-8 bg-slate-900/80 hover:bg-red-900/80 text-slate-300 hover:text-red-300 rounded-full flex items-center justify-center transition-colors text-sm"
              title="Remove"
            >
              ✕
            </button>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 truncate max-w-[200px]">{file.name}</span>
            <span className="text-slate-600 shrink-0 ml-2">{(file.size / 1024).toFixed(1)} KB</span>
          </div>

          {uploading && (
            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5">
                <div
                  className="bg-vault-500 h-1.5 rounded-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={uploading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {uploading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Uploading...</>
            ) : '↑ Upload Image'}
          </button>
        </div>
      )}
    </div>
  );
}
