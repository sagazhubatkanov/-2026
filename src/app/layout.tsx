import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Докторантура Дайындық | D017 Қазақ тілі мен əдебиеті",
  description:
    "D017-Қазақ тілі мен əдебиеті педагогтерін даярлау бағдарламасы бойынша докторантураға түсушілерге арналған 210 сұраққа толық жауаптар жинағы.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="kk">
      <body className="antialiased">{children}</body>
    </html>
  );
}
