"use client";
import { Trophy, Target, BookOpen, CheckCircle2 } from "lucide-react";

interface ProgressBarProps {
  total: number;
  completed: number;
  block1: { total: number; completed: number };
  block2: { total: number; completed: number };
  block3: { total: number; completed: number };
}

export default function ProgressBar({
  total,
  completed,
  block1,
  block2,
  block3,
}: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  const getEmoji = () => {
    if (percentage === 100) return "🏆";
    if (percentage >= 75) return "🔥";
    if (percentage >= 50) return "💪";
    if (percentage >= 25) return "📚";
    return "🌱";
  };

  const getMessage = () => {
    if (percentage === 100) return "Барлық сұраққа дайынсыз! Докторантураға сəт болсын!";
    if (percentage >= 75) return "Керемет! Финишке жакын!";
    if (percentage >= 50) return "Жол жартысынан өттіңіз!";
    if (percentage >= 25) return "Жақсы басталды, жалғастырыңыз!";
    return "Дайындық басталды!";
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-indigo-100 p-5 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">{getEmoji()}</span>
        <div>
          <h3 className="font-bold text-gray-800 text-lg">Дайындық прогресі</h3>
          <p className="text-sm text-gray-500">{getMessage()}</p>
        </div>
      </div>

      {/* Overall progress */}
      <div className="mb-4">
        <div className="flex justify-between text-sm font-semibold text-indigo-700 mb-2">
          <span className="flex items-center gap-1">
            <Target size={14} />
            Жалпы прогрес
          </span>
          <span>
            {completed}/{total} ({percentage}%)
          </span>
        </div>
        <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-700"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Block progress */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "1-Блок", data: block1, color: "from-indigo-400 to-indigo-600" },
          { label: "2-Блок", data: block2, color: "from-purple-400 to-purple-600" },
          { label: "3-Блок", data: block3, color: "from-pink-400 to-rose-600" },
        ].map(({ label, data, color }) => {
          const pct = data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0;
          return (
            <div key={label} className="bg-gray-50 rounded-xl p-3 text-center">
              <div className={`text-xl font-black bg-gradient-to-r ${color} bg-clip-text text-transparent`}>
                {pct}%
              </div>
              <div className="text-xs text-gray-500 mt-1">{label}</div>
              <div className="w-full h-1.5 bg-gray-200 rounded-full mt-2 overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${color} rounded-full transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {data.completed}/{data.total}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mt-4">
        <div className="flex items-center gap-2 bg-green-50 rounded-xl p-3">
          <CheckCircle2 size={20} className="text-green-500" />
          <div>
            <div className="text-lg font-bold text-green-700">{completed}</div>
            <div className="text-xs text-green-600">Оқылды</div>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-amber-50 rounded-xl p-3">
          <BookOpen size={20} className="text-amber-500" />
          <div>
            <div className="text-lg font-bold text-amber-700">{total - completed}</div>
            <div className="text-xs text-amber-600">Қалды</div>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 rounded-xl p-3">
          <Trophy size={20} className="text-indigo-500" />
          <div>
            <div className="text-lg font-bold text-indigo-700">{total}</div>
            <div className="text-xs text-indigo-600">Барлығы</div>
          </div>
        </div>
      </div>
    </div>
  );
}
