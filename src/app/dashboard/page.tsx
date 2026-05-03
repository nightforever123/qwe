"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

interface Note {
  id: number;
  title: string;
  content: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

interface User {
  id: number;
  email: string;
  nickname: string;
  role: string;
  isVerified: boolean;
}

const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState<Note | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (!data.user) {
        router.push("/auth/login");
        return;
      }
      if (!data.user.isVerified) {
        router.push("/auth/verify");
        return;
      }
      setUser(data.user);
    } catch {
      router.push("/auth/login");
    }
  }, [router]);

  const fetchNotes = useCallback(async () => {
    try {
      const res = await fetch("/api/notes");
      const data = await res.json();
      if (res.ok) setNotes(data.notes);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (user) fetchNotes();
  }, [user, fetchNotes]);

  const openCreateModal = () => {
    setEditNote(null);
    setTitle("");
    setContent("");
    setColor(COLORS[0]);
    setShowModal(true);
  };

  const openEditModal = (note: Note) => {
    setEditNote(note);
    setTitle(note.title);
    setContent(note.content);
    setColor(note.color);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);

    try {
      if (editNote) {
        const res = await fetch(`/api/notes/${editNote.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, color }),
        });
        if (res.ok) {
          const data = await res.json();
          setNotes(prev => prev.map(n => n.id === editNote.id ? data.note : n));
        }
      } else {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, content, color }),
        });
        if (res.ok) {
          const data = await res.json();
          setNotes(prev => [data.note, ...prev]);
        }
      }
      setShowModal(false);
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (res.ok) {
        setNotes(prev => prev.filter(n => n.id !== id));
        setDeleteConfirm(null);
      }
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-400 animate-pulse text-lg">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-strong sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📝</span>
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-violet-300 bg-clip-text text-transparent">
              NotesApp
            </h1>
            {user?.role === "developer" && (
              <button
                onClick={() => router.push("/admin")}
                className="badge-dev cursor-pointer hover:opacity-80 transition-opacity"
              >
                ⚡ Админ
              </button>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm hidden sm:block">
              {user?.nickname}
            </span>
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-400 text-sm transition-colors"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Привет, {user?.nickname}! 👋
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              {notes.length} {notes.length === 1 ? "заметка" : notes.length < 5 ? "заметки" : "заметок"}
            </p>
          </div>
          <button onClick={openCreateModal} className="btn-primary flex items-center gap-2">
            <span className="text-lg">+</span>
            <span className="hidden sm:inline">Новая заметка</span>
          </button>
        </div>

        {/* Notes Grid */}
        {notes.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-gray-400 text-lg">Пока нет заметок</p>
            <p className="text-gray-500 text-sm mt-2">Создайте первую!</p>
            <button onClick={openCreateModal} className="btn-primary mt-6">
              + Создать заметку
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map((note, index) => (
              <div
                key={note.id}
                className="note-card glass rounded-2xl p-5 cursor-pointer group animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s`, borderColor: `${note.color}30` }}
                onClick={() => openEditModal(note)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                    style={{ backgroundColor: note.color }}
                  />
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {deleteConfirm === note.id ? (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(note.id); }}
                        className="text-red-400 text-xs font-semibold hover:text-red-300 px-2 py-1"
                      >
                        Удалить?
                      </button>
                    ) : (
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirm(note.id); setTimeout(() => setDeleteConfirm(null), 3000); }}
                        className="text-gray-500 hover:text-red-400 p-1 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
                <h3 className="font-semibold text-white text-lg mb-2 line-clamp-1">{note.title}</h3>
                <p className="text-gray-400 text-sm line-clamp-4 whitespace-pre-wrap">{note.content || "Пустая заметка"}</p>
                <p className="text-gray-600 text-xs mt-4">
                  {new Date(note.updatedAt).toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="glass-strong rounded-3xl p-6 max-w-lg w-full animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-white mb-6">
              {editNote ? "✏️ Редактировать" : "✨ Новая заметка"}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Название</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-field"
                  placeholder="Введите название..."
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Содержание</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="input-field min-h-[150px] resize-y"
                  placeholder="Введите текст..."
                />
              </div>

              <div>
                <label className="block text-gray-400 text-sm mb-2">Цвет</label>
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`color-dot ${color === c ? "active" : ""}`}
                      style={{ backgroundColor: c }}
                      onClick={() => setColor(c)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 rounded-xl border border-white/10 text-gray-400 hover:bg-white/5 transition-all font-semibold"
              >
                Отмена
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !title.trim()}
                className="btn-primary flex-1"
              >
                {saving ? "Сохранение..." : editNote ? "Сохранить" : "Создать"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
