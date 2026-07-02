"use client";
import { useState, useEffect } from "react";
import { X, BookOpen, User, Award } from "lucide-react";

interface Scholar {
  slug: string;
  name: string;
  birthYear: number | null;
  deathYear: number | null;
  bio: string;
  mainWorks: string[];
  researchAreas: string[] | null;
  imageUrl: string | null;
}

interface ScholarModalProps {
  slug: string | null;
  onClose: () => void;
}

export default function ScholarModal({ slug, onClose }: ScholarModalProps) {
  const [scholar, setScholar] = useState<Scholar | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`/api/scholars/${slug}`)
      .then((res) => res.json())
      .then((data) => {
        setScholar(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  if (!slug) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <div className="p-8 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : scholar ? (
          <>
            {/* Header */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-t-2xl relative">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold text-white">
                  {scholar.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{scholar.name}</h2>
                  <p className="text-indigo-200 mt-1">
                    {scholar.birthYear}
                    {scholar.deathYear ? ` – ${scholar.deathYear}` : " – қазіргі уақыт"}
                  </p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Bio */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <User size={18} className="text-indigo-600" />
                  <h3 className="font-bold text-gray-800 text-lg">Өмірбаян</h3>
                </div>
                <p className="text-gray-600 leading-relaxed">{scholar.bio}</p>
              </div>

              {/* Research Areas */}
              {scholar.researchAreas && scholar.researchAreas.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Award size={18} className="text-indigo-600" />
                    <h3 className="font-bold text-gray-800 text-lg">Зерттеу бағыттары</h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {scholar.researchAreas.map((area, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Main Works */}
              {scholar.mainWorks && scholar.mainWorks.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen size={18} className="text-indigo-600" />
                    <h3 className="font-bold text-gray-800 text-lg">Негізгі еңбектері</h3>
                  </div>
                  <ul className="space-y-2">
                    {(scholar.mainWorks as string[]).map((work, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-400 mt-2 flex-shrink-0" />
                        <span className="text-gray-600">{work}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="p-8 text-center text-gray-500">Ғалым туралы ақпарат табылмады</div>
        )}
      </div>
    </div>
  );
}
