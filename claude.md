# UNDERDOG SALES - Development Guidelines

## Project Context

This project is an **AI-powered sales training platform** that helps sales professionals master cold calling through realistic practice scenarios with AI prospects.

**Tech Stack:**
- TypeScript
- React
- Next.js
- TanStack/React-Query
- Supabase

**Language:** English

---

## Core Requirements

### Documentation
WHENEVER making changes to this application you will ALWAYS:

- **Update STRUCTURE.md** - Document the structure of pages (within app folder) and relevant files. Keep it quick and summarized.
- **Update CHANGELOG.md** - Document what modifications were made, at what time, where in the code, and for what purpose. Keep it quick and summarized.

---

### Commands
- Always use **pnpm** (pnpm add / pnpm remove / pnpm build, ...)
- Do NOT ask me to run `pnpm dev` / `pnpm build` or test commands - I do that myself

---

### UI & Styling

**Component Library:**
- We use **shadcn/ui** as the base UI library
- Sometimes use custom implementations or other Tailwind-based libraries

**Icons:**
Always use **@iconify/react**:
```tsx
import { Icon } from "@iconify/react";

// Usage
<Icon icon="mdi-light:home" />
<Icon icon="solar:phone-calling-bold" />
```

**Buttons:**
- All buttons MUST have `cursor-pointer` class

**Responsiveness:**
- EVERYTHING must be **mobile responsive**

---

### Database

- Maintain a **database.sql** file with complete SQL table structures
- When making DB changes/migrations:
  - Update the `database.sql` file
  - If needed, create migration files in `/database/migrations` folder

---

### Next.js App Structure

**Server vs Client Components:**
- Within the `app` folder (layout.tsx, page.tsx, template.tsx):
  - Keep them as `"use server"` whenever possible
  - Call actual rendered layouts that need `"use client"` from `components/sections` folder

---

### Navigation Rules ⚠️

**NEVER EVER use `window.location.href` for navigation in Next.js**

**ALWAYS use proper Next.js navigation:**
```tsx
// ❌ WRONG - Never do this
window.location.href = '/some-page'

// ✅ CORRECT - Client components
import { useRouter } from 'next/navigation'
const router = useRouter()
router.push('/practice')

// ✅ CORRECT - Server components
import { redirect } from 'next/navigation'
redirect('/dashboard')
```

---

### Notifications ⚠️

**NEVER EVER use browser alerts**
- No `alert()`
- No `confirm()`
- No `prompt()`

**ALWAYS use Sonner toast notifications:**
```tsx
import { toast } from "sonner"

// ✅ Success notification
toast.success("Call completed!", {
  description: "Great job on that cold call.",
  icon: <Icon icon="solar:check-circle-bold" className="w-5 h-5 text-green-500" />,
  duration: 5000,
})

// ✅ Error notification
toast.error("Connection failed", {
  description: "Unable to connect to AI prospect. Please try again.",
  icon: <Icon icon="solar:danger-bold" className="w-5 h-5 text-red-500" />,
})

// ✅ Info notification
toast.info("Tip", {
  description: "First impressions matter - have your value prop ready!",
  icon: <Icon icon="solar:info-circle-bold" className="w-5 h-5 text-blue-500" />,
})
```

---

## Project-Specific Notes

This is a **sales training simulator** focused on:
- Cold calling practice with AI prospects
- Realistic scenarios (Founders, CFOs with varied personalities)
- Real-time voice interaction
- Performance feedback and coaching
- Safe practice environment

Keep the user experience focused on **building confidence** and **improving sales skills** through repetitive practice with unpredictable outcomes.

---

## Remember
- Mobile responsive ALWAYS
- Use proper Next.js navigation
- Use Sonner toasts for feedback
- Document changes in STRUCTURE.md and CHANGELOG.md
- Keep it professional but encouraging (this is about helping salespeople improve)