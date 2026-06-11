import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';

export default function ApiKeyPanel() {
  const { addToast } = useToast();
  const [apiKey, setApiKey] = useState(null);
  const [createdAt, setCreatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchApiKey = useCallback(async () => {
    try {
      const { data } = await api.get('/apikey');
      setApiKey(data.apiKey);
      setCreatedAt(data.createdAt);
    } catch (err) {
      if (err.response?.status !== 404) {
        addToast('Failed to load API key.', 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { fetchApiKey(); }, [fetchApiKey]);

  const generate = async () => {
    setGenerating(true);
    try {
      const { data } = await api.post('/apikey/generate');
      setApiKey(data.apiKey);
      setCreatedAt(data.createdAt);
      setVisible(true);
      addToast('API key generated successfully.', 'success');
    } catch {
      addToast('Failed to generate API key.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const copy = async () => {
    if (!apiKey) return;
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    addToast('API key copied to clipboard.', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const maskedKey = apiKey ? `${apiKey.slice(0, 8)}${'•'.repeat(24)}${apiKey.slice(-4)}` : '';

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-semibold text-white">API Key</h2>
          <p className="text-xs text-slate-500 mt-0.5">Use this key to upload images programmatically</p>
        </div>
        <button
          onClick={generate}
          disabled={generating}
          className="btn-secondary text-sm flex items-center gap-2"
        >
          {generating ? (
            <><div className="w-3.5 h-3.5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" /> Generating...</>
          ) : apiKey ? '↺ Regenerate' : '+ Generate Key'}
        </button>
      </div>

      {loading ? (
        <div className="h-12 bg-slate-800 rounded-lg animate-pulse" />
      ) : apiKey ? (
        <>
          <div className="flex items-center gap-2">
            <div className="flex-1 bg-slate-800/60 border border-slate-700 rounded-lg px-4 py-2.5 flex items-center gap-3">
              <code className="font-mono text-sm text-slate-300 flex-1 truncate">
                {visible ? apiKey : maskedKey}
              </code>
              <button
                onClick={() => setVisible((v) => !v)}
                className="text-slate-500 hover:text-slate-300 transition-colors text-xs shrink-0"
                title={visible ? 'Hide key' : 'Show key'}
              >
                {visible ? '👁 Hide' : '👁 Show'}
              </button>
            </div>
            <button
              onClick={copy}
              className="shrink-0 btn-secondary text-sm"
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
          {createdAt && (
            <p className="text-xs text-slate-600 mt-2">
              Generated {new Date(createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
            </p>
          )}
          <div className="mt-4 bg-slate-800/40 rounded-lg p-3 border border-slate-700/50">
            <p className="text-xs text-slate-500 font-mono leading-relaxed">
              <span className="text-slate-400">curl</span> -X POST {window.location.origin}/api/upload \<br />
              &nbsp;&nbsp;<span className="text-slate-400">-H</span> "x-api-key: {visible ? apiKey : maskedKey}" \<br />
              &nbsp;&nbsp;<span className="text-slate-400">-F</span> "image=@/path/to/image.jpg"
            </p>
          </div>
        </>
      ) : (
        <div className="text-center py-6 border border-dashed border-slate-700 rounded-lg">
          <p className="text-sm text-slate-500">No API key yet. Generate one to start uploading programmatically.</p>
        </div>
      )}
    </div>
  );
}
