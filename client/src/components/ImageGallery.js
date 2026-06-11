import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useToast } from '../context/ToastContext';

function formatBytes(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ImageCard({ image, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { addToast } = useToast();

  const handleDelete = async () => {
    if (!window.confirm('Delete this image? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await api.delete(`/upload/${image._id}`);
      addToast('Image deleted.', 'info');
      onDelete(image._id);
    } catch {
      addToast('Failed to delete image.', 'error');
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="group card overflow-hidden hover:border-slate-600 transition-colors">
        <div
          className="aspect-square bg-slate-800 cursor-pointer overflow-hidden"
          onClick={() => setExpanded(true)}
        >
          <img
            src={image.fileUrl}
            alt={image.originalName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%231e293b" width="100" height="100"/%3E%3Ctext x="50" y="55" font-size="24" text-anchor="middle" fill="%23475569"%3E🖼%3C/text%3E%3C/svg%3E';
            }}
          />
        </div>
        <div className="px-3 py-2.5">
          <p className="text-xs font-medium text-slate-300 truncate" title={image.originalName}>
            {image.originalName}
          </p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-slate-600">{formatBytes(image.fileSize)}</span>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="btn-danger"
            >
              {deleting ? '...' : '✕'}
            </button>
          </div>
          <p className="text-xs text-slate-700 mt-1">
            {new Date(image.uploadedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Lightbox */}
      {expanded && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 flex items-center justify-center p-4"
          onClick={() => setExpanded(false)}
        >
          <div className="relative max-w-4xl max-h-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={image.fileUrl}
              alt={image.originalName}
              className="max-h-[85vh] max-w-full rounded-xl shadow-2xl object-contain"
            />
            <button
              onClick={() => setExpanded(false)}
              className="absolute -top-4 -right-4 w-8 h-8 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full flex items-center justify-center transition-colors"
            >
              ✕
            </button>
            <div className="mt-3 text-center">
              <p className="text-sm text-slate-400">{image.originalName}</p>
              <a
                href={image.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-vault-400 hover:text-vault-300 mt-1 inline-block"
              >
                Open original ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function ImageGallery({ refreshKey }) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const { addToast } = useToast();

  const fetchImages = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/upload/images?page=${page}&limit=12`);
      setImages(data.images);
      setPagination(data.pagination);
    } catch {
      addToast('Failed to load images.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => { fetchImages(1); }, [fetchImages, refreshKey]);

  const handleDelete = (id) => setImages((prev) => prev.filter((img) => img._id !== id));

  if (loading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">Gallery</h2>
          <div className="w-20 h-5 bg-slate-800 rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="aspect-square bg-slate-800 animate-pulse" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-slate-800 rounded animate-pulse" />
                <div className="h-3 bg-slate-800 rounded w-1/2 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-white">
          Gallery
          {pagination.total > 0 && (
            <span className="ml-2 text-xs font-normal text-slate-500">{pagination.total} image{pagination.total !== 1 ? 's' : ''}</span>
          )}
        </h2>
        <button
          onClick={() => fetchImages(pagination.page)}
          className="text-xs text-slate-500 hover:text-vault-400 transition-colors"
        >
          ↺ Refresh
        </button>
      </div>

      {images.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-5xl mb-4">🖼️</div>
          <p className="text-slate-400 font-medium">No images yet</p>
          <p className="text-slate-600 text-sm mt-1">Upload your first image using the form above.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((img) => (
              <ImageCard key={img._id} image={img} onDelete={handleDelete} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => fetchImages(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="btn-secondary text-sm disabled:opacity-30"
              >
                ← Prev
              </button>
              <span className="text-sm text-slate-500">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => fetchImages(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages}
                className="btn-secondary text-sm disabled:opacity-30"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
