import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "NotesApp — Заметки с умом",
  description: "Красивое приложение для заметок с авторизацией",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="bg-gradient-main antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
