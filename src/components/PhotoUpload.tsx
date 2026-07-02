"use client";
import { useState, useRef } from "react";
import { Camera, Upload, X, Image as ImageIcon } from "lucide-react";

interface Photo {
  id: number;
  questionId: string;
  photoUrl: string;
  caption: string | null;
}

interface PhotoUploadProps {
  questionId: string;
  photos: Photo[];
  onPhotoAdded: (photo: Photo) => void;
  onPhotoDeleted: (id: number) => void;
}

export default function PhotoUpload({
  questionId,
  photos,
  onPhotoAdded,
  onPhotoDeleted,
}: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    if (!file) return;
    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("photo", file);
    formData.append("questionId", questionId);
    formData.append("caption", caption);

    try {
      const res = await fetch("/api/photos", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const photo = await res.json();
      onPhotoAdded(photo);
      setCaption("");
    } catch {
      setError("Сурет жүктеу сəтсіз болды");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/photos?id=${id}`, { method: "DELETE" });
      onPhotoDeleted(id);
    } catch {
      setError("Суретті өшіру сəтсіз болды");
    }
  };

  return (
    <div className="bg-gradient-to-br from-rose-50 to-pink-50 rounded-2xl p-5 border border-rose-100">
      <div className="flex items-center gap-2 mb-4">
        <Camera size={20} className="text-rose-600" />
        <h3 className="font-bold text-rose-800">Конспект суреттері</h3>
      </div>

      {/* Upload area */}
      <div className="mb-4">
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Сурет атауы (міндетті емес)"
          className="w-full px-3 py-2 rounded-xl border border-rose-200 text-sm mb-2 focus:outline-none focus:border-rose-400"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-rose-300 rounded-xl text-rose-600 hover:bg-rose-100 transition-colors text-sm font-medium disabled:opacity-50"
        >
          {uploading ? (
            <div className="w-4 h-4 border-2 border-rose-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Upload size={18} />
          )}
          {uploading ? "Жүктелуде..." : "Конспект суретін қосу"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleUpload(file);
            e.target.value = "";
          }}
        />
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>

      {/* Photos grid */}
      {photos.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {photos.map((photo) => (
            <div key={photo.id} className="relative group rounded-xl overflow-hidden border border-rose-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.photoUrl}
                alt={photo.caption || "Конспект"}
                className="w-full h-28 object-cover"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors" />
              <button
                onClick={() => handleDelete(photo.id)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
              {photo.caption && (
                <div className="p-1 text-xs text-rose-700 truncate">{photo.caption}</div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-4 text-rose-400">
          <ImageIcon size={32} className="mx-auto mb-2 opacity-50" />
          <p className="text-sm">Конспект суреттері жоқ</p>
        </div>
      )}
    </div>
  );
}
