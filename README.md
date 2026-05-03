# 📝 NotesApp — Заметки с умом

Красивое приложение для заметок с авторизацией, верификацией по email и панелью разработчика.

## ✨ Функции

- 🔐 **Авторизация** — регистрация с email, никнеймом, паролем и подтверждением
- 📧 **Верификация** — 4-значный код на email, таймер 60 сек для повторной отправки
- 📝 **Заметки** — создание, редактирование, удаление с цветовой палитрой
- ⚡ **Панель разработчика** — управление пользователями и их заметками
- 🎨 **Дизайн** — тёмная тема, glassmorphism, анимации, адаптивная вёрстка

## 🔑 Аккаунт разработчика

```
Email:    dev@notesapp.dev
Пароль:   developer123
```

## 🚀 Развертывание на Vercel + Supabase

### 1. Создайте базу данных

Зарегистрируйтесь на [supabase.com](https://supabase.com) и создайте проект. Скопируйте Connection String (Transaction pooler).

### 2. Настройте переменные окружения в Vercel

```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres
JWT_SECRET=your-random-secret-string-here

# Для отправки email (любой SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM="NotesApp <your-email@gmail.com>"
```

### 3. Деплой

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/notesapp)

Или вручную:
```bash
git clone https://github.com/YOUR_USERNAME/notesapp
cd notesapp
npm install
npx drizzle-kit push
npm run build
npm start
```

### 4. Создайте аккаунт разработчика

После деплоя откройте `https://your-app.vercel.app/api/seed` с методом POST:

```bash
curl -X POST https://your-app.vercel.app/api/seed
```

## 📧 Настройка SMTP

### Gmail
1. Включите двухфакторную аутентификацию
2. Создайте пароль приложения: [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Используйте:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
```

### Brevo (бесплатно 300 писем/день)
1. Зарегистрируйтесь на [brevo.com](https://brevo.com)
2. Получите SMTP credentials в настройках
```
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your-login@brevo.com
SMTP_PASS=your-smtp-key
```

### Mailgun, SendGrid, Yandex, Mail.ru
Все SMTP-серверы поддерживаются. Настройте соответствующие переменные.

## 🖥 Режим разработки

Без SMTP сервера приложение работает в **режиме разработки**:
- Код верификации отображается прямо на странице
- Код также выводится в консоль сервера
- Всё функционирует, просто письмо не отправляется

## 📁 Структура проекта

```
src/
├── app/
│   ├── api/
│   │   ├── auth/          # Регистрация, вход, верификация
│   │   ├── notes/         # CRUD заметок
│   │   ├── admin/         # API панели разработчика
│   │   └── seed/          # Создание аккаунта разработчика
│   ├── auth/              # Страницы авторизации
│   ├── admin/             # Панель разработчика
│   ├── dashboard/         # Заметки пользователя
│   └── page.tsx           # Главная страница
├── db/
│   ├── schema.ts          # Схема БД (Drizzle ORM)
│   └── index.ts           # Подключение к БД
└── lib/
    ├── auth.ts            # JWT, хеширование паролей
    └── email.ts           # Отправка email (nodemailer)
```

## 🛠 Технологии

- **Next.js 16** — App Router, Server Actions
- **PostgreSQL** — через Drizzle ORM
- **Tailwind CSS 4** — стилизация
- **JWT (jose)** — авторизация через cookies
- **bcryptjs** — хеширование паролей
- **nodemailer** — отправка email

## 📄 Лицензия

MIT
