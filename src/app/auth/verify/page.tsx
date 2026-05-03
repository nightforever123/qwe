"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export default function VerifyPage() {
  const router = useRouter();
  const [code, setCode] = useState(["", "", "", ""]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);
  const [user, setUser] = useState<{ email: string; nickname: string } | null>(null);
  const [devCode, setDevCode] = useState<string | undefined>();

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(data => {
      if (!data.user) {
        router.push("/auth/login");
        return;
      }
      if (data.user.isVerified) {
        router.push("/dashboard");
        return;
      }
      setUser(data.user);
    }).catch(() => router.push("/auth/login"));
  }, [router]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setTimeout(() => setResendTimer(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendTimer]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const digits = value.replace(/\D/g, "").slice(0, 4);
      const newCode = [...code];
      for (let i = 0; i < digits.length; i++) {
        newCode[index + i] = digits[i];
      }
      setCode(newCode);
      return;
    }

    if (!/^\d*$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 3) {
      const nextInput = document.getElementById(`code-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const fullCode = code.join("");
    if (fullCode.length !== 4) {
      setError("Введите 4 цифры");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: fullCode }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error);
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push("/dashboard"), 1500);
    } catch {
      setError("Ошибка подключения");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = useCallback(async () => {
    setResendLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/resend-code", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      setResendTimer(60);
      if (data.devCode) {
        setDevCode(data.devCode);
      }
    } catch {
      setError("Ошибка отправки");
    } finally {
      setResendLoading(false);
    }
  }, []);

  // Initial timer on mount
  useEffect(() => {
    setResendTimer(60);
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 animate-pulse">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full animate-slide-up">
        <div className="glass rounded-3xl p-8">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">📧</div>
            <h1 className="text-2xl font-bold text-white">Подтверждение</h1>
            <p className="text-gray-400 text-sm mt-2">
              Код отправлен на <span className="text-purple-400">{user.email}</span>
            </p>
          </div>

          {devCode && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 px-4 py-3 rounded-xl mb-6 text-sm text-center animate-scale-in">
              📋 Режим разработки. Код: <span className="font-bold text-lg">{devCode}</span>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm animate-scale-in">
              {error}
            </div>
          )}

          {success ? (
            <div className="text-center py-6 animate-scale-in">
              <div className="text-5xl mb-4">✅</div>
              <p className="text-green-400 font-semibold text-lg">Email подтверждён!</p>
              <p className="text-gray-400 text-sm mt-2">Перенаправление...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center gap-3">
                {code.map((digit, i) => (
                  <input
                    key={i}
                    id={`code-${i}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={digit}
                    onChange={(e) => handleChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className="w-16 h-20 text-center text-3xl font-bold bg-black/30 border border-purple-500/30 rounded-2xl text-white focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? "Проверка..." : "Подтвердить"}
              </button>

              <div className="text-center">
                {resendTimer > 0 ? (
                  <p className="text-gray-500 text-sm">
                    Отправить повторно через{" "}
                    <span className="text-purple-400 font-mono font-bold">
                      {Math.floor(resendTimer / 60)}:{(resendTimer % 60).toString().padStart(2, "0")}
                    </span>
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={resendLoading}
                    className="text-purple-400 hover:text-purple-300 text-sm font-semibold transition-colors"
                  >
                    {resendLoading ? "Отправка..." : "📧 Отправить повторно"}
                  </button>
                )}
              </div>

              <p className="text-gray-600 text-xs text-center">
                ⏱ Код действителен 5 минут
              </p>
            </form>
          )}

          <button
            onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); router.push("/"); }}
            className="mt-6 text-gray-500 hover:text-gray-400 text-sm w-full text-center transition-colors"
          >
            ← Назад
          </button>
        </div>
      </div>
    </div>
  );
}
