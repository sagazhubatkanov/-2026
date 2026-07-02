"use client";
import { useState } from "react";
import { CheckCircle2, XCircle, ChevronRight, RotateCcw, Trophy } from "lucide-react";
import type { SelfTestQuestion } from "@/data/questions";

interface SelfTestProps {
  questions: SelfTestQuestion[];
  onScore?: (score: number) => void;
}

export default function SelfTest({ questions, onScore }: SelfTestProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(questions.length).fill(null));
  const [showResults, setShowResults] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const current = questions[currentQ];
  const isAnswered = selected !== null;

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    setSelected(idx);
    setShowExplanation(true);
    const newAnswers = [...answers];
    newAnswers[currentQ] = idx;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelected(answers[currentQ + 1]);
      setShowExplanation(answers[currentQ + 1] !== null);
    } else {
      const score = answers.filter((a, i) => a === questions[i].correct).length;
      setShowResults(true);
      onScore?.(Math.round((score / questions.length) * 100));
    }
  };

  const handleReset = () => {
    setCurrentQ(0);
    setSelected(null);
    setAnswers(Array(questions.length).fill(null));
    setShowResults(false);
    setShowExplanation(false);
  };

  if (showResults) {
    const score = answers.filter((a, i) => a === questions[i].correct).length;
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-6 border border-emerald-200">
        <div className="text-center mb-6">
          <Trophy size={48} className="mx-auto mb-3 text-yellow-500" />
          <h3 className="text-2xl font-bold text-gray-800">Нəтиже</h3>
          <div className="mt-3">
            <span className="text-5xl font-black text-indigo-600">{percentage}%</span>
            <p className="text-gray-600 mt-1">
              {score}/{questions.length} дұрыс жауап
            </p>
          </div>
          <div className="mt-3">
            {percentage >= 80 ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                <CheckCircle2 size={16} /> Өте жақсы! Докторантураға дайынсыз!
              </span>
            ) : percentage >= 60 ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                Жақсы, бірақ тереңірек зерттеу керек
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                <XCircle size={16} /> Тағы оқу керек
              </span>
            )}
          </div>
        </div>

        <div className="space-y-2 mb-6">
          {questions.map((q, i) => {
            const isCorrect = answers[i] === q.correct;
            return (
              <div
                key={i}
                className={`flex items-center gap-3 p-3 rounded-xl ${
                  isCorrect ? "bg-green-100" : "bg-red-50"
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 size={18} className="text-green-600 flex-shrink-0" />
                ) : (
                  <XCircle size={18} className="text-red-500 flex-shrink-0" />
                )}
                <span className="text-sm text-gray-700 line-clamp-1">{q.question}</span>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleReset}
          className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
        >
          <RotateCcw size={18} />
          Қайтадан тест тапсыру
        </button>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-indigo-600 font-medium mb-2">
          <span>Сұрақ {currentQ + 1}/{questions.length}</span>
          <span>{Math.round(((currentQ + (isAnswered ? 1 : 0)) / questions.length) * 100)}%</span>
        </div>
        <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
            style={{ width: `${((currentQ + (isAnswered ? 1 : 0)) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="mb-5">
        <p className="text-gray-800 font-semibold leading-relaxed text-base">{current.question}</p>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-4">
        {current.options.map((option, idx) => {
          let className =
            "w-full text-left p-3 rounded-xl border-2 text-sm font-medium transition-all duration-200 ";
          if (!isAnswered) {
            className += "border-indigo-200 bg-white text-gray-700 hover:border-indigo-400 hover:bg-indigo-50 cursor-pointer";
          } else if (idx === current.correct) {
            className += "border-green-500 bg-green-50 text-green-800";
          } else if (idx === selected && selected !== current.correct) {
            className += "border-red-400 bg-red-50 text-red-700";
          } else {
            className += "border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed";
          }

          return (
            <button key={idx} className={className} onClick={() => handleSelect(idx)}>
              <span className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                {option}
                {isAnswered && idx === current.correct && (
                  <CheckCircle2 size={16} className="text-green-600 ml-auto" />
                )}
                {isAnswered && idx === selected && selected !== current.correct && (
                  <XCircle size={16} className="text-red-500 ml-auto" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Explanation */}
      {showExplanation && (
        <div
          className={`p-3 rounded-xl text-sm mb-4 ${
            selected === current.correct
              ? "bg-green-100 text-green-800 border border-green-200"
              : "bg-amber-50 text-amber-800 border border-amber-200"
          }`}
        >
          <strong>💡 Түсіндірме:</strong> {current.explanation}
        </div>
      )}

      {/* Next button */}
      {isAnswered && (
        <button
          onClick={handleNext}
          className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
        >
          {currentQ < questions.length - 1 ? (
            <>
              Келесі сұрақ <ChevronRight size={18} />
            </>
          ) : (
            <>
              Нəтижені көру <Trophy size={18} />
            </>
          )}
        </button>
      )}
    </div>
  );
}
