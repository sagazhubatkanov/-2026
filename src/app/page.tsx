"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import { Search, Filter, BookOpen, GraduationCap, ChevronDown } from "lucide-react";
import { allQuestions } from "@/data/questions";
import type { Question } from "@/data/questions";
import QuestionCard from "@/components/QuestionCard";
import ProgressBar from "@/components/ProgressBar";

interface ProgressData {
  isCompleted: boolean;
  notes: string;
  selfTestScore: number | null;
}

interface Photo {
  id: number;
  questionId: string;
  photoUrl: string;
  caption: string | null;
}

type FilterType = "all" | "completed" | "incomplete";

export default function Home() {
  const [progressMap, setProgressMap] = useState<Record<string, ProgressData>>({});
  const [photosMap, setPhotosMap] = useState<Record<string, Photo[]>>({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [activeBlock, setActiveBlock] = useState<number>(0); // 0 = all
  const [loading, setLoading] = useState(true);
  const [expandAll, setExpandAll] = useState(false);

  // Load progress and photos from API
  useEffect(() => {
    const loadData = async () => {
      try {
        const [progressRes, photosRes] = await Promise.all([
          fetch("/api/progress"),
          fetch("/api/photos"),
        ]);
        const progressData = await progressRes.json();
        const photosData = await photosRes.json();

        const pMap: Record<string, ProgressData> = {};
        if (Array.isArray(progressData)) {
          progressData.forEach((p: { questionId: string; isCompleted: boolean; notes: string; selfTestScore: number | null }) => {
            pMap[p.questionId] = {
              isCompleted: p.isCompleted,
              notes: p.notes || "",
              selfTestScore: p.selfTestScore,
            };
          });
        }
        setProgressMap(pMap);

        const phMap: Record<string, Photo[]> = {};
        if (Array.isArray(photosData)) {
          photosData.forEach((photo: Photo) => {
            if (!phMap[photo.questionId]) phMap[photo.questionId] = [];
            phMap[photo.questionId].push(photo);
          });
        }
        setPhotosMap(phMap);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleProgressUpdate = useCallback(
    (questionId: string, data: Partial<ProgressData>) => {
      setProgressMap((prev) => ({
        ...prev,
        [questionId]: {
          isCompleted: prev[questionId]?.isCompleted ?? false,
          notes: prev[questionId]?.notes ?? "",
          selfTestScore: prev[questionId]?.selfTestScore ?? null,
          ...data,
        },
      }));
    },
    []
  );

  const handlePhotoAdded = useCallback((photo: Photo) => {
    setPhotosMap((prev) => ({
      ...prev,
      [photo.questionId]: [...(prev[photo.questionId] || []), photo],
    }));
  }, []);

  const handlePhotoDeleted = useCallback((questionId: string, id: number) => {
    setPhotosMap((prev) => ({
      ...prev,
      [questionId]: (prev[questionId] || []).filter((p) => p.id !== id),
    }));
  }, []);

  // Filtered questions
  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q: Question) => {
      const matchSearch =
        search === "" ||
        q.title.toLowerCase().includes(search.toLowerCase()) ||
        q.id.toLowerCase().includes(search.toLowerCase());
      const matchFilter =
        filter === "all" ||
        (filter === "completed" && progressMap[q.id]?.isCompleted) ||
        (filter === "incomplete" && !progressMap[q.id]?.isCompleted);
      const matchBlock = activeBlock === 0 || q.block === activeBlock;
      return matchSearch && matchFilter && matchBlock;
    });
  }, [search, filter, activeBlock, progressMap]);

  // Progress stats
  const stats = useMemo(() => {
    const total = allQuestions.length;
    const completed = allQuestions.filter((q: Question) => progressMap[q.id]?.isCompleted).length;

    const block1Qs = allQuestions.filter((q: Question) => q.block === 1);
    const block2Qs = allQuestions.filter((q: Question) => q.block === 2);
    const block3Qs = allQuestions.filter((q: Question) => q.block === 3);

    return {
      total,
      completed,
      block1: {
        total: block1Qs.length,
        completed: block1Qs.filter((q: Question) => progressMap[q.id]?.isCompleted).length,
      },
      block2: {
        total: block2Qs.length,
        completed: block2Qs.filter((q: Question) => progressMap[q.id]?.isCompleted).length,
      },
      block3: {
        total: block3Qs.length,
        completed: block3Qs.filter((q: Question) => progressMap[q.id]?.isCompleted).length,
      },
    };
  }, [progressMap]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-indigo-900/95 to-purple-900/95 backdrop-blur-lg border-b border-white/10 shadow-xl">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
              <GraduationCap size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white leading-tight">
                Докторантура Дайындық
              </h1>
              <p className="text-indigo-300 text-xs">
                D017 – Қазақ тілі мен əдебиеті педагогтерін даярлау
              </p>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Сұрақ іздеу..."
                className="w-full pl-9 pr-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-indigo-300 text-sm focus:outline-none focus:border-indigo-400 focus:bg-white/15"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterType)}
                className="px-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-400 cursor-pointer"
              >
                <option value="all" className="bg-indigo-900">Барлығы</option>
                <option value="completed" className="bg-indigo-900">Оқылды</option>
                <option value="incomplete" className="bg-indigo-900">Оқылмады</option>
              </select>

              <select
                value={activeBlock}
                onChange={(e) => setActiveBlock(Number(e.target.value))}
                className="px-3 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-400 cursor-pointer"
              >
                <option value={0} className="bg-indigo-900">Барлық блок</option>
                <option value={1} className="bg-indigo-900">1-Блок</option>
                <option value={2} className="bg-indigo-900">2-Блок</option>
                <option value={3} className="bg-indigo-900">3-Блок</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* Progress */}
        <ProgressBar {...stats} />

        {/* Info bar */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-indigo-200 text-sm">
            <Filter size={14} />
            <span>{filteredQuestions.length} сұрақ табылды</span>
          </div>
          <button
            onClick={() => setExpandAll(!expandAll)}
            className="flex items-center gap-1.5 text-indigo-300 hover:text-white text-xs font-medium transition-colors"
          >
            <ChevronDown size={14} className={expandAll ? "rotate-180" : ""} />
            {expandAll ? "Барлығын жабу" : "Барлығын ашу"}
          </button>
        </div>

        {/* Block headers + Questions */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-indigo-300 text-sm">Жүктелуде...</p>
            </div>
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen size={48} className="mx-auto mb-4 text-indigo-500 opacity-50" />
            <p className="text-indigo-300 text-lg font-medium">Сұрақ табылмады</p>
            <p className="text-indigo-400 text-sm mt-1">Іздеу шартын өзгертіп көріңіз</p>
          </div>
        ) : (
          <div className="space-y-3">
            {[1, 2, 3].map((block) => {
              const blockQuestions = filteredQuestions.filter(
                (q: Question) => q.block === block
              );
              if (blockQuestions.length === 0) return null;

              const blockNames: Record<number, string> = {
                1: "Бірінші блок – Тіл білімі мен əдебиеттану",
                2: "Екінші блок – Когнитивтік лингвистика жəне əдістеме",
                3: "Үшінші блок – Этнолингвистика, фольклортану жəне педагогика",
              };

              const blockGradients: Record<number, string> = {
                1: "from-indigo-500 to-indigo-700",
                2: "from-purple-500 to-purple-700",
                3: "from-rose-500 to-rose-700",
              };

              return (
                <div key={block}>
                  <div
                    className={`bg-gradient-to-r ${blockGradients[block]} rounded-2xl px-5 py-3 mb-3 flex items-center justify-between shadow-lg`}
                  >
                    <h2 className="text-white font-bold text-sm md:text-base">
                      {blockNames[block]}
                    </h2>
                    <span className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {blockQuestions.length} сұрақ
                    </span>
                  </div>

                  <div className="space-y-2">
                    {blockQuestions.map((q: Question) => (
                      <QuestionCard
                        key={q.id}
                        question={q}
                        progress={
                          progressMap[q.id] || {
                            isCompleted: false,
                            notes: "",
                            selfTestScore: null,
                          }
                        }
                        photos={photosMap[q.id] || []}
                        onProgressUpdate={handleProgressUpdate}
                        onPhotoAdded={handlePhotoAdded}
                        onPhotoDeleted={handlePhotoDeleted}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-indigo-400/60 text-xs">
        <p>Докторантурамен сəт болсын! 🎓</p>
        <p className="mt-1">КЕАҚ «Қорқыт Ата атындағы Қызылорда университеті»</p>
      </footer>
    </div>
  );
}
