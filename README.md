# 🇭🇺 Magyar

**Learn Hungarian through conjugation quizzes, grammar lessons, flash cards, and useful everyday phrases.**

🔗 **Live site:** [**magyar.alexberger.dev**](https://magyar.alexberger.dev/)

---

## 📚 Overview

**Magyar** is a Hungarian language learning app focused on practical study tools.  
Practice verb forms with the **Conjugator Quiz** 🧠, review lessons in the **Grammar** section 📖, and build vocabulary with **FSRS-powered Flash Cards** 🗂️.

---

## 👥 Who It's For

Anyone learning Hungarian who wants to:
- Practice verb conjugations by tense and voice ✍️
- Study vocabulary with spaced repetition 🔁
- Review grammar topics like phonetics and possessives 🧩
- Keep a handy phrasebook for common expressions 💬

---

## 💻 Tech Stack

- ⚛️ **React 19 + Vite + TypeScript** - fast, modern front end
- 🎨 **Tailwind CSS + Radix UI** - responsive, accessible UI components
- 🧠 **TanStack Form + Zod** - form state and validation
- ☁️ **Self-hosted Supabase** - phrasebook and flashcard persistence, image hosting, and typed DB access
- 🔁 **ts-fsrs** - spaced repetition scheduling for study cards

---

## Run the offline demo

Use Node.js 22.12+ (or a newer supported release) and npm. From the repository root:

```sh
npm ci
VITE_DEMO_MODE=true npm run dev
```

Open the local URL printed by Vite. The demo includes grammar lessons, the
conjugation quiz, the emotions wheel, search, built-in phrases, and a sample
blog post. Shared flash cards and custom phrase editing are disabled. The demo
does not connect to Supabase or Strapi, even if their environment variables are
set. For PowerShell, set `$env:VITE_DEMO_MODE = 'true'` before running `npm run dev`.

To check and preview a production build of the demo:

```sh
npm test
VITE_DEMO_MODE=true npm run build
npm run preview
```

For a connected development instance, use `npm run dev` with demo mode unset.
Flash cards and saved phrases require `VITE_SUPABASE_URL` and either
`VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY`. The optional
`VITE_STRAPI_URL` configures the blog's content service. The connected app uses
shared data without user accounts, so use an isolated test backend for development.

---

## 🪄 License

This project is licensed under the **MIT License**.

The favicon and app icons use the 🇭🇺 flag from [Twemoji](https://github.com/jdecked/twemoji), licensed under [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/).
