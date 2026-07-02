"use client";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { DiagramData } from "@/data/questions";

const COLORS = [
  "#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981",
  "#3b82f6", "#ef4444", "#14b8a6", "#f97316", "#84cc16",
];

interface DiagramViewProps {
  diagram: DiagramData;
}

export default function DiagramView({ diagram }: DiagramViewProps) {
  const flatData =
    diagram.data[0]?.children && diagram.data[0].children.length > 0
      ? diagram.data[0].children
      : diagram.data;

  if (diagram.type === "pie") {
    return (
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 border border-indigo-100">
        <h4 className="text-center font-bold text-indigo-800 mb-4 text-sm">{diagram.title}</h4>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={flatData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value}%`}
              labelLine={false}
            >
              {flatData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [`${value}%`, "Үлес"]} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (diagram.type === "bar" || diagram.type === "timeline") {
    return (
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 border border-indigo-100">
        <h4 className="text-center font-bold text-indigo-800 mb-4 text-sm">{diagram.title}</h4>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={flatData} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 10, fill: "#4f46e5" }}
              angle={-30}
              textAnchor="end"
              interval={0}
            />
            <YAxis tick={{ fontSize: 11, fill: "#4f46e5" }} />
            <Tooltip
              contentStyle={{ borderRadius: 8, borderColor: "#6366f1" }}
              labelStyle={{ color: "#4f46e5", fontWeight: "bold" }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {flatData.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // Tree type - render as a visual card list
  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 border border-indigo-100">
      <h4 className="text-center font-bold text-indigo-800 mb-4 text-sm">{diagram.title}</h4>
      <div className="flex flex-col items-center gap-3">
        {diagram.data.map((item, i) => (
          <div key={i} className="w-full">
            <div className="bg-indigo-600 text-white text-center py-2 px-4 rounded-lg font-bold text-sm">
              {item.name}
            </div>
            {item.children && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                {item.children.map((child, j) => (
                  <div
                    key={j}
                    className="text-center py-2 px-3 rounded-lg text-sm font-medium text-white"
                    style={{ backgroundColor: COLORS[j % COLORS.length] }}
                  >
                    {child.name}
                    {child.value && <span className="block text-xs opacity-80">{child.value}%</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
