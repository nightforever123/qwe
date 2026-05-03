"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: number;
  email: string;
  nickname: string;
  role: string;
  isVerified: boolean;
  createdAt: string;
}

interface Note {
  id: number;
  title: string;
  content: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  userId?: number;
}

export default function AdminPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalNotes: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<{ user: User; notes: Note[] } | null>(null);
  const [showCreateNote, setShowCreateNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteColor, setNoteColor] = useState("#8b5cf6");
  const [saving, setSaving] = useState(false);
  const [myNotes, setMyNotes] = useState<Note[]>([]);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<number | null>(null);
  const [deleteConfirmNote, setDeleteConfirmNote] = useState<number | null>(null);

  const COLORS = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#06b6d4"];

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (!data.user || data.user.role !== "developer") {
        router.push("/auth/login");
        return;
      }
    } catch {
      router.push("/auth/login");
    }
  }, [router]);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
        setStats(data.stats);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyNotes = useCallback(async () => {
    try {
      const res = await fetch("/api/notes");
      if (res.ok) {
        const data = await res.json();
        setMyNotes(data.notes);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    fetchUsers();
    fetchMyNotes();
  }, [fetchUsers, fetchMyNotes]);

  const openUserProfile = async (userId: number) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedUser(data);
      }
    } catch {
      // ignore
    }
  };

  const deleteUser = async (userId: number) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(prev => prev.filter(u => u.id !== userId));
        setSelectedUser(null);
        setDeleteConfirmUser(null);
        setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
      }
    } catch {
      // ignore
    }
  };

  const deleteNoteAdmin = async (noteId: number) => {
    try {
      const res = await fetch(`/api/admin/notes/${noteId}`, { method: "DELETE" });
      if (res.ok) {
        if (selectedUser) {
          setSelectedUser({
            ...selectedUser,
            notes: selectedUser.notes.filter(n => n.id !== noteId),
          });
        }
        setDeleteConfirmNote(null);
        setStats(prev => ({ ...prev, totalNotes: prev.totalNotes - 1 }));
      }
    } catch {
      // ignore
    }
  };

  const handleCreateNote = async () => {
    if (!noteTitle.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: noteTitle, content: noteContent, color: noteColor }),
      });
      if (res.ok) {
        const data = await res.json();
        setMyNotes(prev => [data.note, ...prev]);
        setShowCreateNote(false);
        setNoteTitle("");
        setNoteContent("");
        setNoteColor("#8b5cf6");
        setStats(prev => ({ ...prev, totalNotes: prev.totalNotes + 1 }));
      }
    } catch {
      // ignore
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMyNote = async (id: number) => {
    try {
      const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMyNotes(prev => prev.filter(n => n.id !== id));
        setDeleteConfirmNote(null);
        setStats(prev => ({ ...prev, totalNotes: prev.totalNotes - 1 }));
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
        <div className="text-gray-400 animate-pulse text-lg">Загрузка панели...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-strong sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <h1 className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-purple-400 bg-clip-text text-transparent">
              Панель разработчика
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/dashboard")}
              className="text-gray-400 hover:text-purple-400 text-sm transition-colors"
            >
              📝 Мои заметки
            </button>
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-400 text-sm transition-colors"
            >
              Выйти
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8 animate-fade-in">
          <div className="glass rounded-2xl p-5">
            <p className="text-gray-400 text-sm">Пользователей</p>
            <p className="text-3xl font-bold text-white mt-1">{stats.totalUsers}</p>
          </div>
          <div className="glass rounded-2xl p-5">
            <p className="text-gray-400 text-sm">Заметок</p>
            <p className="text-3xl font-bold text-white mt-1">{stats.totalNotes}</p>
          </div>
          <div className="glass rounded-2xl p-5 hidden sm:block">
            <p className="text-gray-400 text-sm">Статус</p>
            <p className="text-3xl font-bold text-green-400 mt-1">⚡ Online</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Users List */}
          <div className="lg:col-span-2">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              👥 Пользователи
              <span className="text-gray-500 text-sm font-normal">({users.length})</span>
            </h2>

            <div className="space-y-3">
              {users.map((u, i) => (
                <div
                  key={u.id}
                  className="glass rounded-2xl p-4 cursor-pointer note-card animate-fade-in"
                  style={{ animationDelay: `${i * 0.03}s` }}
                  onClick={() => openUserProfile(u.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {u.nickname.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-white truncate">{u.nickname}</span>
                          {u.role === "developer" ? (
                            <span className="badge-dev">⚡ Разработчик</span>
                          ) : (
                            <span className="badge-user">Пользователь</span>
                          )}
                          {u.isVerified ? (
                            <span className="badge-verified">✓</span>
                          ) : (
                            <span className="badge-unverified">✗</span>
                          )}
                        </div>
                        <p className="text-gray-500 text-sm truncate">{u.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-gray-600 text-xs">
                        {new Date(u.createdAt).toLocaleDateString("ru-RU")}
                      </span>
                      <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar - My Notes or User Profile */}
          <div className="lg:col-span-1">
            {selectedUser ? (
              <div className="animate-scale-in">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    👤 {selectedUser.user.nickname}
                  </h2>
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="text-gray-500 hover:text-white transition-colors text-sm"
                  >
                    ✕ Закрыть
                  </button>
                </div>

                <div className="glass rounded-2xl p-4 mb-4">
                  <div className="space-y-2 text-sm">
                    <p className="text-gray-400">Email: <span className="text-white">{selectedUser.user.email}</span></p>
                    <p className="text-gray-400">Роль: <span className="text-white">{selectedUser.user.role === "developer" ? "⚡ Разработчик" : "Пользователь"}</span></p>
                    <p className="text-gray-400">Подтверждён: <span className={selectedUser.user.isVerified ? "text-green-400" : "text-yellow-400"}>{selectedUser.user.isVerified ? "Да" : "Нет"}</span></p>
                    <p className="text-gray-400">Заметок: <span className="text-white">{selectedUser.notes.length}</span></p>
                  </div>

                  {selectedUser.user.role !== "developer" && (
                    deleteConfirmUser === selectedUser.user.id ? (
                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteUser(selectedUser.user.id); }}
                          className="btn-danger flex-1 text-xs"
                        >
                          Подтвердить
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); setDeleteConfirmUser(null); }}
                          className="flex-1 py-2 rounded-lg border border-white/10 text-gray-400 text-xs hover:bg-white/5"
                        >
                          Отмена
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirmUser(selectedUser.user.id); }}
                        className="btn-danger w-full mt-3 text-xs"
                      >
                        🗑 Удалить пользователя
                      </button>
                    )
                  )}
                </div>

                <h3 className="text-sm font-semibold text-gray-400 mb-3">
                  Заметки ({selectedUser.notes.length})
                </h3>

                <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                  {selectedUser.notes.length === 0 ? (
                    <p className="text-gray-600 text-sm text-center py-4">Нет заметок</p>
                  ) : (
                    selectedUser.notes.map(note => (
                      <div
                        key={note.id}
                        className="glass rounded-xl p-3 animate-fade-in"
                        style={{ borderColor: `${note.color}30` }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: note.color }} />
                              <span className="font-semibold text-white text-sm truncate">{note.title}</span>
                            </div>
                            {note.content && (
                              <p className="text-gray-500 text-xs line-clamp-3 whitespace-pre-wrap">{note.content}</p>
                            )}
                            <p className="text-gray-600 text-xs mt-1">
                              {new Date(note.updatedAt).toLocaleDateString("ru-RU")}
                            </p>
                          </div>
                          {deleteConfirmNote === note.id ? (
                            <div className="flex gap-1 flex-shrink-0">
                              <button
                                onClick={() => deleteNoteAdmin(note.id)}
                                className="text-red-400 text-xs hover:text-red-300"
                              >
                                Да
                              </button>
                              <button
                                onClick={() => setDeleteConfirmNote(null)}
                                className="text-gray-500 text-xs hover:text-gray-400"
                              >
                                Нет
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmNote(note.id)}
                              className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0 p-1"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-white">📝 Мои заметки</h2>
                  <button
                    onClick={() => setShowCreateNote(true)}
                    className="btn-primary text-sm py-1.5 px-3"
                  >
                    + Создать
                  </button>
                </div>

                <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                  {myNotes.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-600 text-sm">Нет заметок</p>
                      <button onClick={() => setShowCreateNote(true)} className="text-purple-400 text-sm mt-2 hover:text-purple-300">
                        Создать первую
                      </button>
                    </div>
                  ) : (
                    myNotes.map(note => (
                      <div
                        key={note.id}
                        className="glass rounded-xl p-3 note-card"
                        style={{ borderColor: `${note.color}30` }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: note.color }} />
                              <span className="font-semibold text-white text-sm truncate">{note.title}</span>
                            </div>
                            {note.content && (
                              <p className="text-gray-500 text-xs line-clamp-2 whitespace-pre-wrap">{note.content}</p>
                            )}
                          </div>
                          {deleteConfirmNote === note.id ? (
                            <div className="flex gap-1 flex-shrink-0">
                              <button
                                onClick={() => handleDeleteMyNote(note.id)}
                                className="text-red-400 text-xs hover:text-red-300"
                              >
                                Да
                              </button>
                              <button
                                onClick={() => setDeleteConfirmNote(null)}
                                className="text-gray-500 text-xs hover:text-gray-400"
                              >
                                Нет
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmNote(note.id)}
                              className="text-gray-600 hover:text-red-400 transition-colors flex-shrink-0 p-1"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Create Note Modal */}
      {showCreateNote && (
        <div
          className="fixed inset-0 z-50 modal-overlay flex items-center justify-center p-4"
          onClick={() => setShowCreateNote(false)}
        >
          <div
            className="glass-strong rounded-3xl p-6 max-w-lg w-full animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-white mb-6">✨ Новая заметка</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-2">Название</label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  className="input-field"
                  placeholder="Введите название..."
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-2">Содержание</label>
                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className="input-field min-h-[120px] resize-y"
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
                      className={`color-dot ${noteColor === c ? "active" : ""}`}
                      style={{ backgroundColor: c }}
                      onClick={() => setNoteColor(c)}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCreateNote(false)}
                className="flex-1 py-3 rounded-xl border border-white/10 text-gray-400 hover:bg-white/5 transition-all font-semibold"
              >
                Отмена
              </button>
              <button
                onClick={handleCreateNote}
                disabled={saving || !noteTitle.trim()}
                className="btn-primary flex-1"
              >
                {saving ? "Создание..." : "Создать"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
