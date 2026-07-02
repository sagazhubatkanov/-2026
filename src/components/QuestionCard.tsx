"use client";
import { useState, useCallback } from "react";
import {
  CheckCircle2,
  Circle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Quote,
  Table2,
  BarChart3,
  FlaskConical,
  Camera,
  Pencil,
  Save,
} from "lucide-react";
import type { Question } from "@/data/questions";
import ScholarModal from "./ScholarModal";
import DiagramView from "./DiagramView";
import SelfTest from "./SelfTest";
import PhotoUpload from "./PhotoUpload";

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

interface QuestionCardProps {
  question: Question;
  progress: ProgressData;
  photos: Photo[];
  onProgressUpdate: (questionId: string, data: Partial<ProgressData>) => void;
  onPhotoAdded: (photo: Photo) => void;
  onPhotoDeleted: (questionId: string, id: number) => void;
}

type TabType = "content" | "scholars" | "examples" | "diagram" | "table" | "test" | "notes" | "photos";

export default function QuestionCard({
  question,
  progress,
  photos,
  onProgressUpdate,
  onPhotoAdded,
  onPhotoDeleted,
}: QuestionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("content");
  const [selectedScholar, setSelectedScholar] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesText, setNotesText] = useState(progress.notes || "");
  const [saving, setSaving] = useState(false);

  const { content } = question;

  const handleComplete = useCallback(async () => {
    const newVal = !progress.isCompleted;
    onProgressUpdate(question.id, { isCompleted: newVal });

    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: question.id,
          isCompleted: newVal,
        }),
      });
    } catch (e) {
      console.error(e);
    }
  }, [progress.isCompleted, question.id, onProgressUpdate]);

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: question.id,
          notes: notesText,
        }),
      });
      onProgressUpdate(question.id, { notes: notesText });
      setEditingNotes(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleScore = async (score: number) => {
    onProgressUpdate(question.id, { selfTestScore: score });
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: question.id,
          selfTestScore: score,
        }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const blockColors: Record<number, string> = {
    1: "from-indigo-600 to-indigo-700",
    2: "from-purple-600 to-purple-700",
    3: "from-rose-600 to-rose-700",
  };

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: "content", label: "Мазмұн", icon: <BookOpen size={14} /> },
    { id: "scholars", label: "Ғалымдар", icon: <Quote size={14} /> },
    { id: "examples", label: "Мысалдар", icon: <FlaskConical size={14} /> },
    { id: "diagram", label: "Диаграмма", icon: <BarChart3 size={14} /> },
    { id: "table", label: "Кесте", icon: <Table2 size={14} /> },
    { id: "test", label: "Тест", icon: <CheckCircle2 size={14} /> },
    { id: "notes", label: "Конспект", icon: <Pencil size={14} /> },
    { id: "photos", label: "Суреттер", icon: <Camera size={14} /> },
  ];

  return (
    <>
      <div
        className={`bg-white rounded-2xl shadow-md border transition-all duration-300 ${
          progress.isCompleted ? "border-green-300 bg-green-50/30" : "border-gray-200"
        }`}
      >
        {/* Header */}
        <div
          className="p-4 cursor-pointer select-none"
          onClick={() => setExpanded(!expanded)}
        >
          <div className="flex items-start gap-3">
            {/* Number badge */}
            <div
              className={`bg-gradient-to-br ${blockColors[question.block] || "from-gray-500 to-gray-600"} text-white rounded-xl px-3 py-1.5 text-xs font-bold flex-shrink-0 min-w-[52px] text-center`}
            >
              {question.id}
            </div>

            {/* Title */}
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-800 leading-snug text-sm md:text-base">
                {question.title}
              </h3>
              {progress.selfTestScore !== null && (
                <span className="inline-flex items-center gap-1 mt-1 text-xs px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full">
                  Тест: {progress.selfTestScore}%
                </span>
              )}
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleComplete();
                }}
                className={`transition-colors ${
                  progress.isCompleted ? "text-green-500" : "text-gray-300 hover:text-green-400"
                }`}
                title={progress.isCompleted ? "Оқылды" : "Оқылды деп белгіле"}
              >
                {progress.isCompleted ? (
                  <CheckCircle2 size={24} />
                ) : (
                  <Circle size={24} />
                )}
              </button>
              {expanded ? (
                <ChevronUp size={20} className="text-gray-400" />
              ) : (
                <ChevronDown size={20} className="text-gray-400" />
              )}
            </div>
          </div>
        </div>

        {/* Expanded content */}
        {expanded && (
          <div className="px-4 pb-4">
            {/* Tabs */}
            <div className="flex gap-1 flex-wrap mb-4 p-1 bg-gray-100 rounded-xl">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === tab.id
                      ? "bg-white text-indigo-700 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab content */}
            {activeTab === "content" && (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-5 border border-indigo-100">
                  <h4 className="font-bold text-indigo-800 mb-3 flex items-center gap-2">
                    <BookOpen size={16} />
                    Толық анықтама
                  </h4>
                  <p className="text-gray-700 leading-relaxed text-sm">{content.definition}</p>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-100">
                  <h4 className="font-bold text-amber-800 mb-3">📋 Толық шолу</h4>
                  <p className="text-gray-700 leading-relaxed text-sm">{content.overview}</p>
                </div>
              </div>
            )}

            {activeTab === "scholars" && (
              <div className="space-y-3">
                {content.scholars.map((ref, i) => (
                  <div
                    key={i}
                    className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-4 border border-purple-100"
                  >
                    <button
                      onClick={() => setSelectedScholar(ref.scholarSlug)}
                      className="font-bold text-indigo-700 hover:text-indigo-900 hover:underline text-sm mb-2 text-left"
                    >
                      👤 {ref.scholarName}
                    </button>
                    <blockquote className="border-l-3 border-purple-400 pl-3 my-2">
                      <p className="text-gray-700 italic text-sm leading-relaxed">
                        &ldquo;{ref.quote}&rdquo;
                      </p>
                    </blockquote>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-medium">
                        📚 {ref.work}
                      </span>
                      <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-xs">
                        {ref.year} ж.
                      </span>
                      {ref.page && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs">
                          {ref.page} б.
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "examples" && (
              <div className="space-y-4">
                {content.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-emerald-200 overflow-hidden shadow-sm"
                  >
                    <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2">
                      <span className="text-white font-bold text-sm">
                        Мысал {i + 1}: {ex.title}
                      </span>
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="bg-emerald-50 rounded-xl p-3 border-l-4 border-emerald-400">
                        <p className="text-gray-700 text-sm leading-relaxed">{ex.text}</p>
                      </div>
                      <div className="bg-amber-50 rounded-xl p-3 border-l-4 border-amber-400">
                        <p className="text-xs font-bold text-amber-700 mb-1">🔍 Талдау:</p>
                        <p className="text-gray-700 text-sm leading-relaxed">{ex.analysis}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "diagram" && content.diagram && (
              <DiagramView diagram={content.diagram} />
            )}

            {activeTab === "table" && content.tableData && (
              <div className="overflow-x-auto rounded-2xl border border-indigo-100">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-indigo-600 to-purple-600">
                      {content.tableData.headers.map((h, i) => (
                        <th
                          key={i}
                          className="px-4 py-3 text-left text-white font-bold text-xs whitespace-nowrap"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {content.tableData.rows.map((row, ri) => (
                      <tr
                        key={ri}
                        className={ri % 2 === 0 ? "bg-white" : "bg-indigo-50/50"}
                      >
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`px-4 py-2.5 text-xs text-gray-700 border-t border-gray-100 ${
                              ci === 0 ? "font-semibold text-indigo-700" : ""
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "test" && (
              <SelfTest questions={content.selfTest} onScore={handleScore} />
            )}

            {activeTab === "notes" && (
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-5 border border-amber-100">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-amber-800 flex items-center gap-2">
                    <Pencil size={16} />
                    Менің конспектім
                  </h4>
                  <div className="flex gap-2">
                    {editingNotes ? (
                      <button
                        onClick={handleSaveNotes}
                        disabled={saving}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700"
                      >
                        <Save size={12} />
                        {saving ? "Сақталуда..." : "Сақтау"}
                      </button>
                    ) : (
                      <button
                        onClick={() => setEditingNotes(true)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-semibold hover:bg-amber-700"
                      >
                        <Pencil size={12} />
                        Өңдеу
                      </button>
                    )}
                  </div>
                </div>
                {editingNotes ? (
                  <textarea
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    rows={8}
                    placeholder="Конспектіңізді осында жазыңыз..."
                    className="w-full p-3 rounded-xl border border-amber-200 text-sm text-gray-700 focus:outline-none focus:border-amber-400 bg-white resize-y"
                  />
                ) : (
                  <div className="min-h-[120px] bg-white rounded-xl p-3 border border-amber-200">
                    {notesText ? (
                      <p className="text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">
                        {notesText}
                      </p>
                    ) : (
                      <p className="text-gray-400 text-sm italic">
                        Конспект жазылмаған. &quot;Өңдеу&quot; батырмасын басыңыз.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "photos" && (
              <PhotoUpload
                questionId={question.id}
                photos={photos}
                onPhotoAdded={onPhotoAdded}
                onPhotoDeleted={(id) => onPhotoDeleted(question.id, id)}
              />
            )}
          </div>
        )}
      </div>

      <ScholarModal slug={selectedScholar} onClose={() => setSelectedScholar(null)} />
    </>
  );
}
