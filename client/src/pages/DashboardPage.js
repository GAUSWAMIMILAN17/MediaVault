import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import ApiKeyPanel from "../components/ApiKeyPanel";
import UploadForm from "../components/UploadForm";
import ImageGallery from "../components/ImageGallery";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const [galleryKey, setGalleryKey] = useState(0);

  const handleLogout = () => {
    logout();
    addToast("Logged out successfully.", "info");
  };

  const handleUploadSuccess = () => setGalleryKey((k) => k + 1);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Top nav */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-vault-600/30 border border-vault-600/40 rounded-lg flex items-center justify-center text-base">
              🗄️
            </div>
            <span className="text-base font-bold text-white tracking-tight">
              MediaVault
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-7 h-7 bg-vault-700/40 rounded-full flex items-center justify-center text-xs font-semibold text-vault-300">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div className="text-sm">
                <p className="text-slate-200 font-medium leading-tight">
                  {user?.name}
                </p>
                <p className="text-slate-500 text-xs leading-tight">
                  {user?.email}
                </p>
              </div>
            </div>
            <button onClick={handleLogout} className="btn-secondary text-sm">
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Welcome banner */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Manage your images and API access from here.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-1 space-y-6">
            {/* User info card */}
            <div className="card p-5">
              <h2 className="text-base font-semibold text-white mb-4">
                Account
              </h2>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-vault-700/40 rounded-xl flex items-center justify-center text-xl font-bold text-vault-300 shrink-0">
                  {user?.name?.[0]?.toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">
                    {user?.name}
                  </p>
                  <p className="text-sm text-slate-500 truncate">
                    {user?.email}
                  </p>
                </div>
              </div>
              <div className="border-t border-slate-800 pt-3">
                <p className="text-xs text-slate-600">
                  Member since{" "}
                  <span className="text-slate-500">
                    {user?.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })
                      : "—"}
                  </span>
                </p>
              </div>
            </div>

            {/* API Key */}
            <ApiKeyPanel />

            {/* Upload */}
            <UploadForm onUploadSuccess={handleUploadSuccess} />
          </div>

          {/* Right column — gallery */}
          <div className="lg:col-span-2">
            <ImageGallery refreshKey={galleryKey} />
          </div>
        </div>
      </main>
    </div>
  );
}
