"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (data.user) {
        if (data.user.role === "developer") {
          router.push("/admin");
        } else if (!data.user.isVerified) {
          router.push("/auth/verify");
        } else {
          router.push("/dashboard");
        }
      }
    }).catch(() => {});
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center animate-fade-in">
        <div className="glass rounded-3xl p-10">
          <div className="text-6xl mb-6">📝</div>
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-purple-400 to-violet-300 bg-clip-text text-transparent">
            NotesApp
          </h1>
          <p className="text-gray-400 mb-8 text-lg">
            Красивое приложение для заметок с авторизацией
          </p>

          <div className="space-y-3">
            <button
              onClick={() => router.push("/auth/login")}
              className="btn-primary w-full text-center block"
            >
              Войти
            </button>
            <button
              onClick={() => router.push("/auth/register")}
              className="w-full text-center block py-3 px-6 rounded-xl border border-purple-500/30 text-purple-300 hover:bg-purple-500/10 transition-all font-semibold"
            >
              Регистрация
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5">
            <p className="text-gray-500 text-sm">
              🔐 Безопасное хранение данных
            </p>
            <p className="text-gray-600 text-xs mt-2">
              Аккаунт разработчика: dev@notesapp.dev / developer123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
