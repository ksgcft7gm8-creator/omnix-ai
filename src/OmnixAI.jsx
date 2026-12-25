import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sparkles, Code2, Globe, Smartphone, Monitor, Bot, Briefcase, Wrench,
  Plus, Search, Trash2, Copy, Download, Rocket, Settings, FolderPlus,
  FileCode, Play, RefreshCw, History, Lock, Unlock, Cloud, CloudUpload,
  CloudDownload, CheckCircle2, AlertCircle, Languages, Eye, Columns,
  Maximize2, Minimize2, Terminal, Send, RotateCcw, Save, Edit3, Shield,
  Database, Cpu, Layers, ArrowRight, X, Check
} from 'lucide-react';

// ==================================================
// STORAGE KEYS & DEFAULTS
// ==================================================
const STORAGE_KEYS = {
  lang: 'omnix_lang_v2',
  projects: 'omnix_projects_v2',
  settings: 'omnix_settings_v2',
  usage: 'omnix_usage_v2',
  lastSync: 'omnix_last_sync_v2',
  pin: 'omnix_owner_pin_v2',
};

const DEFAULT_SETTINGS = {
  enableLiveAi: false,
  provider: 'gemini', // 'gemini' | 'openai' | 'openrouter' | 'ollama' | 'local'
  apiKey: '',
  model: 'gemini-2.0-flash',
  baseUrl: '',
  supabaseUrl: '',
  supabaseAnonKey: '',
  cloudSyncEnabled: false,
};

const CATEGORIES = [
  { id: 'website', icon: Globe, ar: 'موقع ويب', en: 'Website', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  { id: 'webapp', icon: Code2, ar: 'تطبيق ويب', en: 'Web App', color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
  { id: 'mobile', icon: Smartphone, ar: 'تطبيق جوال', en: 'Mobile App', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  { id: 'desktop', icon: Monitor, ar: 'برنامج سطح مكتب', en: 'Desktop App', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
  { id: 'ai', icon: Bot, ar: 'مساعد ذكي', en: 'AI Assistant', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20' },
  { id: 'business', icon: Briefcase, ar: 'نظام أعمال', en: 'Business System', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  { id: 'tool', icon: Wrench, ar: 'أداة مخصصة', en: 'Custom Tool', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
];

const SUPABASE_SQL = `create table if not exists public.omnix_projects (
  id text primary key,
  name text not null,
  category text,
  dir text default 'rtl',
  files jsonb not null default '[]'::jsonb,
  versions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.omnix_projects enable row level security;
create policy "Allow owner access" on public.omnix_projects
  for all using (true) with check (true);`;

const I18N = {
  ar: {
    brand: 'OMNIX AI',
    tagline: 'تخيّله. ابنِه. أطلقه.',
    nav: {
      dashboard: 'لوحة التحكم',
      studio: 'الاستوديو',
      deploy: 'النشر و PWA',
      settings: 'الإعدادات',
    },
    welcome: 'مرحباً بك في استوديو OMNIX AI',
    welcomeSub: 'صف فكرة مشروعك بالعربية أو الإنجليزية وسنحوّلها فوراً إلى كود حقيقي قابل للتعديل والتصدير.',
    promptPlaceholder: 'مثال: أنشئ نظام إدارة مخزون بواجهة عربية مع إدارة المنتجات وتقارير المبيعات...',
    generateBtn: 'إنشاء المشروع',
    recentProjects: 'المشاريع الأخيرة',
    searchPlaceholder: 'ابحث في المشاريع...',
    allCategories: 'الكل',
    noProjects: 'لا توجد مشاريع بعد. ابدأ بكتابة فكرة بالأعلى!',
    stats: {
      projects: 'المشاريع',
      files: 'إجمالي الملفات',
      tokens: 'التوكنات المستهلكة',
      storage: 'التخزين المحلي',
    },
    studio: {
      files: 'الملفات',
      editor: 'المحرر',
      preview: 'المعاينة',
      chat: 'تعديل بالذكاء',
      newFile: 'ملف جديد',
      saveVersion: 'حفظ نسخة',
      exportZip: 'تصدير ZIP',
      findReplace: 'بحث واستبدال',
      replaceAll: 'استبدال الكل',
      chatPlaceholder: 'اكتب تعديلاً... مثال: #0ea5e9 أو title:اسم جديد أو rtl / ltr',
      apply: 'تطبيق',
      versions: 'سجل الإصدارات',
      restore: 'استعادة',
      console: 'وحدة التحكم',
      noProject: 'اختر مشروعاً من لوحة التحكم لفتحه في الاستوديو.',
    },
    deploy: {
      title: 'خطة الإطلاق والنشر المجاني',
      subtitle: 'اتبع الخطوات التالية لنشر مشروعك بأقل تكلفة ممكنة (Free-First).',
      pwaTitle: 'ملفات PWA لمنصة OMNIX AI نفسها',
      copyManifest: 'نسخ manifest.json',
      copySw: 'نسخ sw.js',
      injectPwa: 'حقن ملفات PWA في المشروع الحالي',
    },
    settings: {
      title: 'إعدادات المنصة',
      aiTitle: 'محوّل الذكاء الاصطناعي (Provider-Independent)',
      enableLive: 'تفعيل الاتصال الحي بالذكاء الاصطناعي',
      provider: 'مزوّد الخدمة',
      apiKey: 'مفتاح API (يحفظ محلياً في متصفحك فقط)',
      model: 'النموذج (Model)',
      baseUrl: 'رابط مخصص (اختياري لـ OpenAI / Ollama)',
      testConn: 'اختبار الاتصال',
      cloudTitle: 'المزامنة السحابية (Supabase)',
      supabaseUrl: 'رابط مشروع Supabase (Project URL)',
      supabaseKey: 'مفتاح Anon العام',
      copySql: 'نسخ كود إنشاء الجدول (SQL)',
      pushCloud: 'رفع المشاريع للسحابة',
      pullCloud: 'جلب ومزامنة من السحابة',
      lastSync: 'آخر مزامنة:',
      pinTitle: 'قفل أمان المالك (Owner PIN)',
      pinPlaceholder: 'أدخل PIN من 4 إلى 8 أرقام',
      savePin: 'تفعيل / تحديث PIN',
      clearPin: 'إلغاء القفل',
      lockNow: 'قفل الجلسة الآن',
      backupTitle: 'النسخ الاحتياطي المحلي (JSON)',
      exportBackup: 'تصدير نسخة احتياطية',
      importBackup: 'استيراد نسخة احتياطية',
    },
    toasts: {
      created: 'تم إنشاء المشروع بنجاح!',
      deleted: 'تم حذف المشروع.',
      saved: 'تم الحفظ.',
      versionSaved: 'تم حفظ نسخة جديدة في السجل.',
      versionRestored: 'تمت استعادة الإصدار بنجاح.',
      modApplied: 'تم تطبيق التعديل على المشروع.',
      modUnknown: 'استخدم أمر مثل: #00ff88 أو title:العنوان أو rtl/ltr أو فعّل الذكاء الحي.',
      aiErrorFallback: 'تعذّر الاتصال بمزوّد الذكاء الحي — تم التحويل للمحرك المحلي.',
      copied: 'تم النسخ للحافظة.',
      exported: 'تم التصدير بنجاح.',
      pinSaved: 'تم حفظ رمز PIN.',
      pinRemoved: 'تم إزالة رمز PIN.',
      wrongPin: 'رمز PIN غير صحيح.',
      syncOk: 'تمت المزامنة السحابية بنجاح.',
      syncErr: 'فشل الاتصال بالسحابة. تحقق من الرابط والمفتاح.',
    },
  },
  en: {
    brand: 'OMNIX AI',
    tagline: 'Imagine it. Build it. Launch it.',
    nav: {
      dashboard: 'Dashboard',
      studio: 'Studio',
      deploy: 'Deploy & PWA',
      settings: 'Settings',
    },
    welcome: 'Welcome to OMNIX AI Studio',
    welcomeSub: 'Describe your project idea in Arabic or English and generate real, editable, exportable code instantly.',
    promptPlaceholder: 'Example: Create an inventory management system with Arabic support, products, and sales reports...',
    generateBtn: 'Generate Project',
    recentProjects: 'Recent Projects',
    searchPlaceholder: 'Search projects...',
    allCategories: 'All',
    noProjects: 'No projects yet. Describe an idea above to get started!',
    stats: {
      projects: 'Projects',
      files: 'Total Files',
      tokens: 'Tokens Used',
      storage: 'Local Storage',
    },
    studio: {
      files: 'Files',
      editor: 'Editor',
      preview: 'Preview',
      chat: 'AI Modify',
      newFile: 'New File',
      saveVersion: 'Snapshot',
      exportZip: 'Export ZIP',
      findReplace: 'Find & Replace',
      replaceAll: 'Replace All',
      chatPlaceholder: 'Command... e.g. #0ea5e9 or title:New Name or rtl / ltr',
      apply: 'Apply',
      versions: 'Version History',
      restore: 'Restore',
      console: 'Console',
      noProject: 'Select a project from the Dashboard to open it in Studio.',
    },
    deploy: {
      title: 'Free-First Launch Roadmap',
      subtitle: 'Follow these 4 steps to deploy with minimal operating costs.',
      pwaTitle: 'PWA Files for OMNIX AI Itself',
      copyManifest: 'Copy manifest.json',
      copySw: 'Copy sw.js',
      injectPwa: 'Inject PWA into active project',
    },
    settings: {
      title: 'Platform Settings',
      aiTitle: 'AI Provider Adapter (Provider-Independent)',
      enableLive: 'Enable Live AI Connection',
      provider: 'Provider',
      apiKey: 'API Key (Stored locally in browser only)',
      model: 'Model',
      baseUrl: 'Custom Base URL (Optional for OpenAI / Ollama)',
      testConn: 'Test Connection',
      cloudTitle: 'Cloud Database Sync (Supabase)',
      supabaseUrl: 'Supabase Project URL',
      supabaseKey: 'Supabase Anon Public Key',
      copySql: 'Copy Table SQL',
      pushCloud: 'Push to Cloud',
      pullCloud: 'Pull & Merge from Cloud',
      lastSync: 'Last sync:',
      pinTitle: 'Owner Security PIN',
      pinPlaceholder: 'Enter 4-8 digit PIN',
      savePin: 'Set / Update PIN',
      clearPin: 'Remove PIN',
      lockNow: 'Lock Session Now',
      backupTitle: 'Local JSON Backup',
      exportBackup: 'Export Backup',
      importBackup: 'Import Backup',
    },
    toasts: {
      created: 'Project created successfully!',
      deleted: 'Project deleted.',
      saved: 'Saved.',
      versionSaved: 'Snapshot saved to history.',
      versionRestored: 'Version restored.',
      modApplied: 'Modification applied to project.',
      modUnknown: 'Try: #00ff88, title:New Name, rtl/ltr, or enable Live AI.',
      aiErrorFallback: 'Live AI failed — fell back to local rule engine.',
      copied: 'Copied to clipboard.',
      exported: 'Exported successfully.',
      pinSaved: 'Owner PIN saved.',
      pinRemoved: 'Owner PIN removed.',
      wrongPin: 'Incorrect PIN.',
      syncOk: 'Cloud sync completed.',
      syncErr: 'Cloud sync failed. Check URL and key.',
    },
  },
};

// ==================================================
// HELPERS
// ==================================================
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function generateId() {
  return 'omx_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
}

function generateProjectFiles(prompt, category, dir = 'rtl') {
  const cleanTitle = prompt.length > 42 ? prompt.slice(0, 42).trim() + '...' : prompt.trim();
  const isAr = dir === 'rtl';

  const html = `<!DOCTYPE html>
<html lang="${isAr ? 'ar' : 'en'}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(cleanTitle)}</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="topbar">
    <div class="brand">OMNIX <span>APP</span></div>
    <nav>
      <a href="#features">${isAr ? 'المزايا' : 'Features'}</a>
      <a href="#data">${isAr ? 'البيانات' : 'Workspace'}</a>
    </nav>
  </header>
  <main class="container">
    <section class="hero">
      <div class="badge">${escapeHtml(category.toUpperCase())}</div>
      <h1>${escapeHtml(cleanTitle)}</h1>
      <p>${escapeHtml(prompt)}</p>
      <button id="actionBtn" class="btn-primary">${isAr ? 'بدء التشغيل' : 'Launch Action'}</button>
    </section>
    <section id="data" class="grid">
      <div class="card">
        <h3>${isAr ? 'الحالة' : 'Status'}</h3>
        <p id="statusText">${isAr ? 'جاهز للعمل' : 'Ready'}</p>
      </div>
      <div class="card">
        <h3>${isAr ? 'العناصر' : 'Items'}</h3>
        <p id="countText">0</p>
      </div>
      <div class="card">
        <h3>${isAr ? 'الأداء' : 'Performance'}</h3>
        <p>100%</p>
      </div>
    </section>
  </main>
  <script src="app.js"></script>
</body>
</html>`;

  const css = `:root {
  --bg: #0b0f19;
  --card: #111827;
  --text: #f3f4f6;
  --muted: #9ca3af;
  --accent: #10b981;
}
* { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
body { background: var(--bg); color: var(--text); min-height: 100vh; }
.topbar { display: flex; justify-content: space-between; align-items: center; padding: 18px 28px; border-bottom: 1px solid rgba(255,255,255,0.08); background: rgba(17,24,39,0.8); }
.brand { font-weight: 800; letter-spacing: 1px; }
.brand span { color: var(--accent); }
.topbar nav a { color: var(--muted); text-decoration: none; margin-inline-start: 18px; font-size: 14px; }
.container { max-width: 980px; margin: 0 auto; padding: 48px 24px; }
.hero { text-align: center; padding: 40px 24px; border-radius: 20px; background: var(--card); border: 1px solid rgba(255,255,255,0.08); }
.badge { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 12px; color: var(--accent); border: 1px solid var(--accent); margin-bottom: 14px; }
.hero h1 { font-size: 28px; margin-bottom: 12px; }
.hero p { color: var(--muted); margin-bottom: 24px; line-height: 1.6; }
.btn-primary { background: var(--accent); color: #052e16; border: none; padding: 12px 26px; border-radius: 10px; font-weight: 700; cursor: pointer; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-top: 28px; }
.card { background: var(--card); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 22px; }
.card h3 { font-size: 14px; color: var(--muted); margin-bottom: 8px; }
.card p { font-size: 22px; font-weight: 700; color: var(--accent); }`;

  const js = `let counter = 0;
const btn = document.getElementById('actionBtn');
const countText = document.getElementById('countText');
const statusText = document.getElementById('statusText');

if (btn) {
  btn.addEventListener('click', () => {
    counter += 1;
    countText.textContent = String(counter);
    statusText.textContent = '${isAr ? 'تم التحديث' : 'Updated'} #' + counter;
    console.log('Action triggered:', counter);
  });
}`;

  const readme = `# ${cleanTitle}\n\nGenerated by **OMNIX AI** (${category}).\n\n## Run Locally\nOpen \`index.html\` in your browser or serve the folder with any static server.\n`;

  const files = [
    { name: 'index.html', content: html },
    { name: 'styles.css', content: css },
    { name: 'app.js', content: js },
    { name: 'README.md', content: readme },
  ];

  if (category === 'mobile') {
    files.push({
      name: 'lib/main.dart',
      content: `import 'package:flutter/material.dart';\n\nvoid main() => runApp(const OmnixApp());\n\nclass OmnixApp extends StatelessWidget {\n  const OmnixApp({super.key});\n  @override\n  Widget build(BuildContext context) {\n    return MaterialApp(\n      title: '${cleanTitle.replace(/'/g, '')}',\n      theme: ThemeData.dark(),\n      home: Scaffold(\n        appBar: AppBar(title: const Text('${cleanTitle.replace(/'/g, '')}')),\n        body: const Center(child: Text('Built with OMNIX AI')),\n      ),\n    );\n  }\n}\n`,
    });
  } else if (category === 'webapp' || category === 'desktop') {
    files.push({
      name: 'src/App.jsx',
      content: `import React from 'react';\n\nexport default function App() {\n  return (\n    <div style={{ padding: 32, background: '#0b0f19', color: '#fff', minHeight: '100vh' }}>\n      <h1>${cleanTitle.replace(/</g, '')}</h1>\n      <p>Generated by OMNIX AI</p>\n    </div>\n  );\n}\n`,
    });
  }

  return files;
}

const OMNIX_MANIFEST = JSON.stringify(
  {
    name: 'OMNIX AI Studio',
    short_name: 'OMNIX AI',
    start_url: '/',
    display: 'standalone',
    background_color: '#070b14',
    theme_color: '#10b981',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
  null,
  2
);

const OMNIX_SW = `self.addEventListener('install', (e) => {
  self.skipWaiting();
});
self.addEventListener('fetch', (e) => {
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});`;

async function callLiveAIProvider(settings, systemPrompt, userPrompt) {
  const { provider, apiKey, model, baseUrl } = settings;
  const start = performance.now();

  if (provider === 'gemini') {
    if (!apiKey) throw new Error('Missing Gemini API Key');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model || 'gemini-2.0-flash'
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      }),
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const tokens = data?.usageMetadata?.totalTokenCount || Math.ceil((systemPrompt.length + userPrompt.length + text.length) / 4);
    return { text, tokens, latency: Math.round(performance.now() - start) };
  }

  if (provider === 'ollama') {
    const endpoint = (baseUrl || 'http://localhost:11434').replace(/\/$/, '') + '/api/chat';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model || 'llama3',
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
    const data = await res.json();
    const text = data?.message?.content || '';
    const tokens = Math.ceil((systemPrompt.length + userPrompt.length + text.length) / 4);
    return { text, tokens, latency: Math.round(performance.now() - start) };
  }

  // OpenAI / OpenRouter compatible
  const defaultBase = provider === 'openrouter' ? 'https://openrouter.ai/api/v1' : 'https://api.openai.com/v1';
  const endpoint = (baseUrl || defaultBase).replace(/\/$/, '') + '/chat/completions';
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || (provider === 'openrouter' ? 'openai/gpt-4o-mini' : 'gpt-4o-mini'),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`AI HTTP ${res.status}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || '';
  const tokens = data?.usage?.total_tokens || Math.ceil((systemPrompt.length + userPrompt.length + text.length) / 4);
  return { text, tokens, latency: Math.round(performance.now() - start) };
}

function buildBundledHtml(project) {
  if (!project) return '';
  const htmlFile = project.files.find((f) => f.name === 'index.html')?.content || '<h1>No index.html</h1>';
  const cssFile = project.files.find((f) => f.name === 'styles.css')?.content || '';
  const jsFile = project.files.find((f) => f.name === 'app.js')?.content || '';

  const consoleBridge = `<script>
    (function(){
      const send = (type, args) => window.parent.postMessage({ source: 'omnix-preview', type, msg: args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ') }, '*');
      const origLog = console.log; console.log = (...a) => { send('log', a); origLog.apply(console, a); };
      const origErr = console.error; console.error = (...a) => { send('error', a); origErr.apply(console, a); };
      window.addEventListener('error', (e) => send('error', [e.message]));
    })();
  </script>`;

  let out = htmlFile.replace(/<link[^>]+styles\.css[^>]*>/i, `<style>${cssFile}</style>`);
  out = out.replace(/<script[^>]+app\.js[^>]*><\/script>/i, `<script>${jsFile}</script>`);
  if (out.includes('</head>')) {
    out = out.replace('</head>', `${consoleBridge}</head>`);
  } else {
    out = consoleBridge + out;
  }
  return out;
}

// ==================================================
// MAIN COMPONENT
// ==================================================
export default function OmnixAI() {
  const [lang, setLang] = useState(() => localStorage.getItem(STORAGE_KEYS.lang) || 'ar');
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'studio' | 'deploy' | 'settings'
  const [projects, setProjects] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.projects) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [settings, setSettings] = useState(() => {
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || '{}') };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [usage, setUsage] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.usage) || '{"tokens":0,"requests":0}');
    } catch {
      return { tokens: 0, requests: 0 };
    }
  });
  const [lastSyncAt, setLastSyncAt] = useState(() => localStorage.getItem(STORAGE_KEYS.lastSync) || '');
  const [ownerPin, setOwnerPin] = useState(() => localStorage.getItem(STORAGE_KEYS.pin) || '');
  const [isLocked, setIsLocked] = useState(() => Boolean(localStorage.getItem(STORAGE_KEYS.pin)));
  const [pinInput, setPinInput] = useState('');
  const [newPinSetting, setNewPinSetting] = useState('');

  const [activeProjectId, setActiveProjectId] = useState(() => projects[0]?.id || null);
  const [activeFileName, setActiveFileName] = useState('index.html');
  const [promptInput, setPromptInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('website');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState('all');

  // Studio UI states
  const [viewport, setViewport] = useState('desktop'); // 'desktop' | 'tablet' | 'mobile'
  const [studioLayout, setStudioLayout] = useState('split'); // 'split' | 'editor' | 'preview'
  const [mobileTab, setMobileTab] = useState('editor'); // 'files' | 'editor' | 'preview' | 'chat'
  const [previewKey, setPreviewKey] = useState(0);
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isAiModifying, setIsAiModifying] = useState(false);
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [showFind, setShowFind] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [connStatus, setConnStatus] = useState(null);
  const [testingConn, setTestingConn] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [toasts, setToasts] = useState([]);

  const t = I18N[lang] || I18N.ar;
  const isRtl = lang === 'ar';

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || null,
    [projects, activeProjectId]
  );

  const activeFile = useMemo(
    () => activeProject?.files.find((f) => f.name === activeFileName) || activeProject?.files[0] || null,
    [activeProject, activeFileName]
  );

  // Persist effects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.usage, JSON.stringify(usage));
  }, [usage]);

  useEffect(() => {
    if (lastSyncAt) localStorage.setItem(STORAGE_KEYS.lastSync, lastSyncAt);
  }, [lastSyncAt]);

  // Listen for iframe console logs
  useEffect(() => {
    const onMsg = (e) => {
      if (e.data?.source === 'omnix-preview') {
        setConsoleLogs((prev) => [...prev.slice(-39), { type: e.data.type, msg: e.data.msg, time: new Date().toLocaleTimeString() }]);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const addToast = (message, type = 'success') => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((item) => item.id !== id)), 3200);
  };

  const recordUsage = (tokens = 0) => {
    setUsage((prev) => ({
      tokens: prev.tokens + tokens,
      requests: prev.requests + 1,
    }));
  };

  // CRUD & Project Handlers
  const handleGenerateProject = (e) => {
    e?.preventDefault();
    if (!promptInput.trim()) return;
    const now = new Date().toISOString();
    const hasArabic = /[\u0600-\u06FF]/.test(promptInput);
    const dir = hasArabic || lang === 'ar' ? 'rtl' : 'ltr';
    const proj = {
      id: generateId(),
      name: promptInput.trim().slice(0, 42),
      category: selectedCategory,
      dir,
      files: generateProjectFiles(promptInput.trim(), selectedCategory, dir),
      versions: [],
      createdAt: now,
      updatedAt: now,
    };
    setProjects((prev) => [proj, ...prev]);
    setActiveProjectId(proj.id);
    setActiveFileName('index.html');
    setPromptInput('');
    setView('studio');
    setConsoleLogs([]);
    addToast(t.toasts.created);
  };

  const handleOpenProject = (id) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    setActiveProjectId(id);
    setActiveFileName(target.files[0]?.name || 'index.html');
    setConsoleLogs([]);
    setView('studio');
  };

  const handleDeleteProject = (id) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (activeProjectId === id) setActiveProjectId(null);
    addToast(t.toasts.deleted, 'info');
  };

  const handleDuplicateProject = (proj) => {
    const now = new Date().toISOString();
    const copy = {
      ...proj,
      id: generateId(),
      name: proj.name + ' (Copy)',
      createdAt: now,
      updatedAt: now,
    };
    setProjects((prev) => [copy, ...prev]);
    addToast(t.toasts.created);
  };

  const handleUpdateFileContent = (content) => {
    if (!activeProject || !activeFile) return;
    const now = new Date().toISOString();
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              updatedAt: now,
              files: p.files.map((f) => (f.name === activeFile.name ? { ...f, content } : f)),
            }
          : p
      )
    );
  };

  const handleCreateFile = () => {
    if (!activeProject) return;
    const name = window.prompt(isRtl ? 'اسم الملف الجديد (مثال: notes.js)' : 'New file name (e.g. notes.js)');
    if (!name || !name.trim()) return;
    const clean = name.trim();
    if (activeProject.files.some((f) => f.name === clean)) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, updatedAt: new Date().toISOString(), files: [...p.files, { name: clean, content: '' }] }
          : p
      )
    );
    setActiveFileName(clean);
  };

  const handleDeleteFile = (fileName) => {
    if (!activeProject || activeProject.files.length <= 1) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, updatedAt: new Date().toISOString(), files: p.files.filter((f) => f.name !== fileName) }
          : p
      )
    );
    if (activeFileName === fileName) {
      const next = activeProject.files.find((f) => f.name !== fileName);
      if (next) setActiveFileName(next.name);
    }
  };

  const handleReplaceAll = () => {
    if (!activeFile || !findText) return;
    handleUpdateFileContent(activeFile.content.split(findText).join(replaceText));
    addToast(t.toasts.modApplied);
  };

  const handleSaveVersion = () => {
    if (!activeProject) return;
    const snap = {
      id: generateId(),
      label: new Date().toLocaleString(),
      files: JSON.parse(JSON.stringify(activeProject.files)),
    };
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, versions: [snap, ...(p.versions || [])].slice(0, 12) }
          : p
      )
    );
    addToast(t.toasts.versionSaved);
  };

  const handleRestoreVersion = (snap) => {
    if (!activeProject) return;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? { ...p, updatedAt: new Date().toISOString(), files: JSON.parse(JSON.stringify(snap.files)) }
          : p
      )
    );
    setPreviewKey((k) => k + 1);
    addToast(t.toasts.versionRestored);
  };

  const handleConversationalModify = async (e) => {
    e.preventDefault();
    if (!activeProject || !chatInput.trim()) return;
    const cmd = chatInput.trim();

    if (settings.enableLiveAi && settings.provider !== 'local' && activeFile) {
      setIsAiModifying(true);
      try {
        const sys = `You are OMNIX AI code editor. Return ONLY the complete updated code for the file "${activeFile.name}" without markdown fences or explanation.`;
        const usr = `Instruction: ${cmd}\n\nCurrent content:\n${activeFile.content}`;
        const res = await callLiveAIProvider(settings, sys, usr);
        recordUsage(res.tokens);
        const cleaned = res.text.replace(/^```[\w]*\n?/, '').replace(/```$/, '').trim();
        if (cleaned) {
          handleUpdateFileContent(cleaned);
          setChatInput('');
          setPreviewKey((k) => k + 1);
          addToast(t.toasts.modApplied);
          return;
        }
      } catch {
        addToast(t.toasts.aiErrorFallback, 'info');
      } finally {
        setIsAiModifying(false);
      }
    }

    // Local Rule Engine fallback
    const lower = cmd.toLowerCase();
    let applied = false;
    const colorMatch = cmd.match(/#[0-9a-fA-F]{3,6}/);

    if (colorMatch) {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== activeProject.id) return p;
          const files = p.files.map((f) =>
            f.name === 'styles.css'
              ? { ...f, content: f.content.replace(/--accent:\s*[^;]+;/, `--accent: ${colorMatch[0]};`) }
              : f
          );
          return { ...p, updatedAt: new Date().toISOString(), files };
        })
      );
      applied = true;
    } else if (lower.startsWith('title:')) {
      const newTitle = cmd.slice(6).trim();
      if (newTitle) {
        setProjects((prev) =>
          prev.map((p) => {
            if (p.id !== activeProject.id) return p;
            const files = p.files.map((f) =>
              f.name === 'index.html'
                ? {
                    ...f,
                    content: f.content
                      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(newTitle)}</title>`)
                      .replace(/<h1>[\s\S]*?<\/h1>/i, `<h1>${escapeHtml(newTitle)}</h1>`),
                  }
                : f
            );
            return { ...p, name: newTitle, updatedAt: new Date().toISOString(), files };
          })
        );
        applied = true;
      }
    } else if (lower === 'rtl' || lower === 'ltr') {
      setProjects((prev) =>
        prev.map((p) => {
          if (p.id !== activeProject.id) return p;
          const files = p.files.map((f) =>
            f.name === 'index.html'
              ? { ...f, content: f.content.replace(/dir=["'](rtl|ltr)["']/i, `dir="${lower}"`) }
              : f
          );
          return { ...p, dir: lower, updatedAt: new Date().toISOString(), files };
        })
      );
      applied = true;
    }

    if (applied) {
      setChatInput('');
      setPreviewKey((k) => k + 1);
      addToast(t.toasts.modApplied);
    } else {
      addToast(t.toasts.modUnknown, 'info');
    }
  };

  // Real ZIP export with fallback
  const handleExportZip = async () => {
    if (!activeProject) return;
    const safeName = activeProject.name.replace(/[^\w\u0600-\u06FF-]+/g, '_') || 'omnix_project';
    try {
      if (!window.JSZip) {
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
      }
      const zip = new window.JSZip();
      activeProject.files.forEach((f) => zip.file(f.name, f.content));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}.zip`;
      a.click();
      URL.revokeObjectURL(url);
      addToast(t.toasts.exported);
    } catch {
      const bundled = buildBundledHtml(activeProject);
      const blob = new Blob([bundled], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}.html`;
      a.click();
      URL.revokeObjectURL(url);
      addToast(t.toasts.exported);
    }
  };

  // Test AI Connection
  const handleTestAi = async () => {
    setTestingConn(true);
    setConnStatus(null);
    try {
      const res = await callLiveAIProvider(settings, 'Reply with OK only.', 'ping');
      setConnStatus({ ok: true, msg: `Connected (${res.latency} ms)` });
      recordUsage(res.tokens);
    } catch (err) {
      setConnStatus({ ok: false, msg: err.message || 'Connection failed' });
    } finally {
      setTestingConn(false);
    }
  };

  // Smart Supabase Cloud Sync
  const handlePushCloud = async () => {
    if (!settings.supabaseUrl || !settings.supabaseAnonKey) {
      addToast(t.toasts.syncErr, 'error');
      return;
    }
    setSyncing(true);
    try {
      const base = settings.supabaseUrl.replace(/\/$/, '');
      const payload = projects.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        dir: p.dir,
        files: p.files,
        versions: p.versions || [],
        updated_at: p.updatedAt || new Date().toISOString(),
        created_at: p.createdAt || new Date().toISOString(),
      }));
      const res = await fetch(`${base}/rest/v1/omnix_projects?on_conflict=id`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: settings.supabaseAnonKey,
          Authorization: `Bearer ${settings.supabaseAnonKey}`,
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const ts = new Date().toLocaleString();
      setLastSyncAt(ts);
      addToast(t.toasts.syncOk);
    } catch {
      addToast(t.toasts.syncErr, 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handlePullCloud = async () => {
    if (!settings.supabaseUrl || !settings.supabaseAnonKey) {
      addToast(t.toasts.syncErr, 'error');
      return;
    }
    setSyncing(true);
    try {
      const base = settings.supabaseUrl.replace(/\/$/, '');
      const res = await fetch(`${base}/rest/v1/omnix_projects?select=*`, {
        headers: {
          apikey: settings.supabaseAnonKey,
          Authorization: `Bearer ${settings.supabaseAnonKey}`,
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const remote = await res.json();
      setProjects((prev) => {
        const map = new Map(prev.map((p) => [p.id, p]));
        remote.forEach((r) => {
          const local = map.get(r.id);
          const remoteTime = new Date(r.updated_at || 0).getTime();
          const localTime = local ? new Date(local.updatedAt || 0).getTime() : 0;
          if (!local || remoteTime >= localTime) {
            map.set(r.id, {
              id: r.id,
              name: r.name,
              category: r.category || 'website',
              dir: r.dir || 'rtl',
              files: Array.isArray(r.files) ? r.files : [],
              versions: Array.isArray(r.versions) ? r.versions : [],
              updatedAt: r.updated_at,
              createdAt: r.created_at,
            });
          }
        });
        return Array.from(map.values()).sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
      });
      setLastSyncAt(new Date().toLocaleString());
      addToast(t.toasts.syncOk);
    } catch {
      addToast(t.toasts.syncErr, 'error');
    } finally {
      setSyncing(false);
    }
  };

  // Owner PIN handlers
  const handleSavePin = () => {
    const clean = newPinSetting.trim();
    if (!/^\d{4,8}$/.test(clean)) return;
    localStorage.setItem(STORAGE_KEYS.pin, clean);
    setOwnerPin(clean);
    setNewPinSetting('');
    addToast(t.toasts.pinSaved);
  };

  const handleClearPin = () => {
    localStorage.removeItem(STORAGE_KEYS.pin);
    setOwnerPin('');
    setIsLocked(false);
    addToast(t.toasts.pinRemoved, 'info');
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pinInput === ownerPin) {
      setIsLocked(false);
      setPinInput('');
    } else {
      addToast(t.toasts.wrongPin, 'error');
    }
  };

  const copyText = (text) => {
    navigator.clipboard?.writeText(text);
    addToast(t.toasts.copied);
  };

  const injectPwaToActive = () => {
    if (!activeProject) return;
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeProject.id) return p;
        const others = p.files.filter((f) => f.name !== 'manifest.json' && f.name !== 'sw.js');
        return {
          ...p,
          updatedAt: new Date().toISOString(),
          files: [
            ...others,
            { name: 'manifest.json', content: OMNIX_MANIFEST },
            { name: 'sw.js', content: OMNIX_SW },
          ],
        };
      })
    );
    addToast(t.toasts.modApplied);
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify({ projects, settings, usage }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'omnix_ai_backup.json';
    a.click();
    URL.revokeObjectURL(url);
    addToast(t.toasts.exported);
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (Array.isArray(data.projects)) setProjects(data.projects);
        if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
        if (data.usage) setUsage(data.usage);
        addToast(t.toasts.saved);
      } catch {
        addToast('Invalid JSON backup', 'error');
      }
    };
    reader.readAsText(file);
  };

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchCat = filterCat === 'all' || p.category === filterCat;
      const matchQ = !searchQuery.trim() || p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchQ;
    });
  }, [projects, filterCat, searchQuery]);

  const totalFiles = useMemo(() => projects.reduce((sum, p) => sum + (p.files?.length || 0), 0), [projects]);
  const storageKb = useMemo(() => {
    try {
      return Math.round((JSON.stringify(projects).length / 1024) * 10) / 10;
    } catch {
      return 0;
    }
  }, [projects]);

  const bundledPreview = useMemo(() => buildBundledHtml(activeProject), [activeProject, previewKey]);

  // LOCK SCREEN
  if (isLocked && ownerPin) {
    return (
      <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#070b14] text-white flex items-center justify-center p-4">
        <form onSubmit={handleUnlock} className="w-full max-w-sm bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-8 text-center shadow-2xl">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold mb-1">OMNIX AI</h1>
          <p className="text-sm text-slate-400 mb-6">{isRtl ? 'أدخل رمز PIN للمتابعة' : 'Enter Owner PIN to unlock'}</p>
          <input
            type="password"
            inputMode="numeric"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••"
            className="w-full text-center tracking-[0.5em] text-xl bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 mb-4 focus:outline-none focus:border-emerald-400"
          />
          <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition">
            <Unlock className="w-4 h-4" />
            {isRtl ? 'فتح القفل' : 'Unlock'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans">
      {/* TOASTS */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg border backdrop-blur-md ${
              toast.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/40 text-rose-200'
                : toast.type === 'info'
                ? 'bg-slate-900/90 border-blue-500/40 text-blue-200'
                : 'bg-emerald-950/90 border-emerald-500/40 text-emerald-200'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setView('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold tracking-wide text-white leading-none">{t.brand}</div>
              <div className="text-[10px] text-emerald-400 mt-0.5 hidden sm:block">{t.tagline}</div>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-slate-900/80 border border-white/10 rounded-xl p-1">
            {[
              { id: 'dashboard', label: t.nav.dashboard, icon: Layers },
              { id: 'studio', label: t.nav.studio, icon: Code2 },
              { id: 'deploy', label: t.nav.deploy, icon: Rocket },
              { id: 'settings', label: t.nav.settings, icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition ${
                    active ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {ownerPin && (
              <button
                onClick={() => setIsLocked(true)}
                title={t.settings.lockNow}
                className="p-2 rounded-lg bg-slate-900 border border-white/10 text-slate-300 hover:text-emerald-400"
              >
                <Lock className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs font-semibold text-slate-200 hover:border-emerald-500/40"
            >
              <Languages className="w-4 h-4 text-cyan-400" />
              {lang === 'ar' ? 'EN' : 'AR'}
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {/* ================= DASHBOARD ================= */}
        {view === 'dashboard' && (
          <div className="space-y-6">
            {/* Hero Prompt Box */}
            <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#0d1424] to-slate-900 border border-emerald-500/20 p-6 sm:p-8 shadow-2xl">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">{t.welcome}</h1>
              <p className="text-slate-400 text-sm sm:text-base mb-6 max-w-2xl">{t.welcomeSub}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const active = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                        active ? `${cat.bg} ${cat.color}` : 'bg-slate-950/60 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {isRtl ? cat.ar : cat.en}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleGenerateProject} className="flex flex-col sm:flex-row gap-3">
                <input
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder={t.promptPlaceholder}
                  className="flex-1 bg-slate-950 border border-white/15 rounded-2xl px-4 py-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
                />
                <button
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-500/20"
                >
                  <Sparkles className="w-4 h-4" />
                  {t.generateBtn}
                </button>
              </form>
            </section>

            {/* Stats Row */}
            <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: t.stats.projects, value: projects.length, icon: Layers, color: 'text-emerald-400' },
                { label: t.stats.files, value: totalFiles, icon: FileCode, color: 'text-cyan-400' },
                { label: t.stats.tokens, value: usage.tokens.toLocaleString(), icon: Cpu, color: 'text-blue-400' },
                { label: t.stats.storage, value: `${storageKb} KB`, icon: Database, color: 'text-purple-400' },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={i} className="rounded-2xl bg-slate-900/70 border border-white/10 p-4">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                      <span>{s.label}</span>
                      <Icon className={`w-4 h-4 ${s.color}`} />
                    </div>
                    <div className="text-2xl font-bold text-white">{s.value}</div>
                  </div>
                );
              })}
            </section>

            {/* Projects List */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-white">{t.recentProjects}</h2>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="w-4 h-4 text-slate-500 absolute top-2.5 start-3" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full bg-slate-900 border border-white/10 rounded-xl ps-9 pe-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <select
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                    className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="all">{t.allCategories}</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{isRtl ? c.ar : c.en}</option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/40 p-12 text-center text-slate-400 text-sm">
                  {t.noProjects}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredProjects.map((proj) => {
                    const cat = CATEGORIES.find((c) => c.id === proj.category) || CATEGORIES[0];
                    const Icon = cat.icon;
                    return (
                      <div key={proj.id} className="rounded-2xl bg-slate-900/80 border border-white/10 hover:border-emerald-500/40 p-5 flex flex-col justify-between transition group">
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${cat.bg} ${cat.color}`}>
                              <Icon className="w-3 h-3" />
                              {isRtl ? cat.ar : cat.en}
                            </span>
                            <span className="text-[11px] text-slate-500">{proj.files?.length || 0} files</span>
                          </div>
                          <h3 className="font-bold text-white mb-1 line-clamp-1">{proj.name}</h3>
                          <p className="text-xs text-slate-500 mb-4">{new Date(proj.updatedAt || proj.createdAt).toLocaleString()}</p>
                        </div>
                        <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                          <button
                            onClick={() => handleOpenProject(proj.id)}
                            className="flex-1 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 rounded-xl py-2 text-xs font-bold transition"
                          >
                            {isRtl ? 'فتح في الاستوديو' : 'Open Studio'}
                          </button>
                          <button onClick={() => handleDuplicateProject(proj)} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDeleteProject(proj.id)} className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/50 text-slate-300 hover:text-rose-300">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ================= STUDIO ================= */}
        {view === 'studio' && (
          !activeProject ? (
            <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-16 text-center">
              <Code2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 mb-4">{t.studio.noProject}</p>
              <button onClick={() => setView('dashboard')} className="bg-emerald-500 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm">
                {t.nav.dashboard}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 h-[calc(100vh-120px)] min-h-[560px]">
              {/* Studio Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 border border-white/10 rounded-2xl p-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-white px-2">{activeProject.name}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">{activeProject.dir.toUpperCase()}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button onClick={() => setShowFind((s) => !s)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1">
                    <Search className="w-3.5 h-3.5" /> {t.studio.findReplace}
                  </button>
                  <button onClick={handleSaveVersion} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1">
                    <Save className="w-3.5 h-3.5 text-emerald-400" /> {t.studio.saveVersion}
                  </button>
                  <button onClick={() => setShowVersions((s) => !s)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1">
                    <History className="w-3.5 h-3.5 text-cyan-400" /> ({activeProject.versions?.length || 0})
                  </button>
                  <button onClick={handleExportZip} className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" /> {t.studio.exportZip}
                  </button>
                  <div className="hidden lg:flex items-center gap-1 border-s border-white/10 ps-2">
                    <button onClick={() => setStudioLayout('editor')} className={`p-1.5 rounded ${studioLayout === 'editor' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'}`}><Code2 className="w-4 h-4" /></button>
                    <button onClick={() => setStudioLayout('split')} className={`p-1.5 rounded ${studioLayout === 'split' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'}`}><Columns className="w-4 h-4" /></button>
                    <button onClick={() => setStudioLayout('preview')} className={`p-1.5 rounded ${studioLayout === 'preview' ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'}`}><Eye className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>

              {/* Find & Replace Bar */}
              {showFind && (
                <div className="flex flex-wrap items-center gap-2 bg-slate-900 border border-white/10 rounded-xl p-2.5">
                  <input value={findText} onChange={(e) => setFindText(e.target.value)} placeholder={isRtl ? 'بحث عن...' : 'Find...'} className="bg-slate-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white" />
                  <input value={replaceText} onChange={(e) => setReplaceText(e.target.value)} placeholder={isRtl ? 'استبدال بـ...' : 'Replace with...'} className="bg-slate-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white" />
                  <button onClick={handleReplaceAll} className="bg-cyan-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs">{t.studio.replaceAll}</button>
                  <button onClick={() => setShowFind(false)} className="ms-auto text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
                </div>
              )}

              {/* Versions Drawer */}
              {showVersions && (
                <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-3 flex flex-wrap gap-2 items-center">
                  <span className="text-xs font-bold text-cyan-300">{t.studio.versions}:</span>
                  {(activeProject.versions || []).length === 0 ? (
                    <span className="text-xs text-slate-500">{isRtl ? 'لا توجد نسخ محفوظة بعد' : 'No snapshots yet'}</span>
                  ) : (
                    activeProject.versions.map((v) => (
                      <button key={v.id} onClick={() => handleRestoreVersion(v)} className="text-xs bg-slate-800 hover:bg-cyan-900/50 border border-white/10 rounded-lg px-2.5 py-1 flex items-center gap-1">
                        <RotateCcw className="w-3 h-3 text-cyan-400" /> {v.label}
                      </button>
                    ))
                  )}
                </div>
              )}

              {/* Mobile Tab Switcher */}
              <div className="flex lg:hidden bg-slate-900 border border-white/10 rounded-xl p-1">
                {['files', 'editor', 'preview', 'chat'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setMobileTab(tab)}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg ${mobileTab === tab ? 'bg-emerald-500/20 text-emerald-300' : 'text-slate-400'}`}
                  >
                    {t.studio[tab]}
                  </button>
                ))}
              </div>

              {/* Studio Main Workspace */}
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 min-h-0">
                {/* File Explorer */}
                <aside className={`lg:col-span-2 bg-slate-900/80 border border-white/10 rounded-2xl p-3 flex flex-col min-h-0 ${mobileTab === 'files' ? 'flex' : 'hidden lg:flex'}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-300">{t.studio.files}</span>
                    <button onClick={handleCreateFile} title={t.studio.newFile} className="p-1 rounded hover:bg-slate-800 text-emerald-400">
                      <FolderPlus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-1">
                    {activeProject.files.map((f) => (
                      <div
                        key={f.name}
                        onClick={() => { setActiveFileName(f.name); setMobileTab('editor'); }}
                        className={`group flex items-center justify-between px-2.5 py-2 rounded-lg text-xs cursor-pointer ${
                          activeFile?.name === f.name ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <FileCode className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{f.name}</span>
                        </span>
                        {activeProject.files.length > 1 && (
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDeleteFile(f.name); }}
                            className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </aside>

                {/* Code Editor */}
                <section
                  className={`${
                    studioLayout === 'preview' ? 'hidden' : studioLayout === 'editor' ? 'lg:col-span-10' : 'lg:col-span-5'
                  } bg-slate-950 border border-white/10 rounded-2xl flex flex-col min-h-0 overflow-hidden ${mobileTab === 'editor' ? 'flex' : 'hidden lg:flex'}`}
                >
                  <div className="px-3 py-2 bg-slate-900 border-b border-white/10 text-xs font-mono text-emerald-300 flex items-center justify-between">
                    <span>{activeFile?.name}</span>
                    <span className="text-slate-500">{activeFile?.content?.length || 0} chars</span>
                  </div>
                  <textarea
                    dir="ltr"
                    spellCheck={false}
                    value={activeFile?.content || ''}
                    onChange={(e) => handleUpdateFileContent(e.target.value)}
                    className="flex-1 w-full bg-[#090d16] text-slate-200 font-mono text-xs leading-6 p-4 resize-none focus:outline-none"
                  />
                </section>

                {/* Live Preview + Console */}
                <section
                  className={`${
                    studioLayout === 'editor' ? 'hidden' : studioLayout === 'preview' ? 'lg:col-span-10' : 'lg:col-span-5'
                  } bg-slate-900/80 border border-white/10 rounded-2xl flex flex-col min-h-0 overflow-hidden ${mobileTab === 'preview' ? 'flex' : 'hidden lg:flex'}`}
                >
                  <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Play className="w-3.5 h-3.5 text-emerald-400" /> {t.studio.preview}
                    </span>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setViewport('desktop')} className={`p-1 rounded ${viewport === 'desktop' ? 'bg-slate-700 text-emerald-400' : 'text-slate-400'}`}><Monitor className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setViewport('tablet')} className={`p-1 rounded ${viewport === 'tablet' ? 'bg-slate-700 text-emerald-400' : 'text-slate-400'}`}><Layers className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setViewport('mobile')} className={`p-1 rounded ${viewport === 'mobile' ? 'bg-slate-700 text-emerald-400' : 'text-slate-400'}`}><Smartphone className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setPreviewKey((k) => k + 1)} className="p-1 rounded text-slate-400 hover:text-white"><RefreshCw className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                  <div className="flex-1 bg-slate-950 flex justify-center overflow-auto p-2">
                    <iframe
                      key={previewKey}
                      title="OMNIX Preview"
                      sandbox="allow-scripts"
                      srcDoc={bundledPreview}
                      className={`bg-white rounded-lg border border-white/10 h-full transition-all ${
                        viewport === 'mobile' ? 'w-[375px]' : viewport === 'tablet' ? 'w-[768px]' : 'w-full'
                      }`}
                    />
                  </div>
                  <div className="h-24 border-t border-white/10 bg-[#05080f] p-2 overflow-y-auto font-mono text-[11px]">
                    <div className="text-slate-500 flex items-center justify-between mb-1">
                      <span className="flex items-center gap-1"><Terminal className="w-3 h-3" /> {t.studio.console}</span>
                      <button onClick={() => setConsoleLogs([])} className="hover:text-white">clear</button>
                    </div>
                    {consoleLogs.map((l, i) => (
                      <div key={i} className={l.type === 'error' ? 'text-rose-400' : 'text-emerald-400'}>
                        [{l.time}] {l.msg}
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Conversational AI Modify Bar */}
              <form onSubmit={handleConversationalModify} className={`flex items-center gap-2 bg-slate-900 border border-emerald-500/25 rounded-2xl p-2 ${mobileTab === 'chat' ? 'flex' : 'hidden lg:flex'}`}>
                <Bot className="w-5 h-5 text-emerald-400 ms-2 shrink-0" />
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={t.studio.chatPlaceholder}
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none px-2 py-1.5"
                />
                <button
                  type="submit"
                  disabled={isAiModifying}
                  className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5"
                >
                  {isAiModifying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  {t.studio.apply}
                </button>
              </form>
            </div>
          )
        )}

        {/* ================= DEPLOY & PWA ================= */}
        {view === 'deploy' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">{t.deploy.title}</h1>
              <p className="text-sm text-slate-400">{t.deploy.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { step: '01', title: isRtl ? 'تصدير المشروع كـ ZIP' : 'Export ZIP Package', desc: isRtl ? 'حمّل ملفات المشروع الكاملة من الاستوديو بما فيها index.html و README.md.' : 'Download the full source package from Studio including README.md.' },
                { step: '02', title: isRtl ? 'رفع على GitHub' : 'Push to GitHub', desc: isRtl ? 'أنشئ مستودعاً خاصاً أو عاماً مجاناً وارفع ملفات المشروع.' : 'Create a free GitHub repository and push your project files.' },
                { step: '03', title: isRtl ? 'النشر على Vercel أو Netlify' : 'Deploy on Vercel / Netlify', desc: isRtl ? 'اربط المستودع بخطة Hobby المجانية لتحصل على HTTPS ودومين فوري.' : 'Connect your repo on a free Hobby tier for instant HTTPS and CDN.' },
                { step: '04', title: isRtl ? 'حماية مفاتيح AI' : 'Protect AI API Keys', desc: isRtl ? 'استخدم Edge Function أو Cloudflare Worker كوسيط لإخفاء المفاتيح في الإنتاج.' : 'Use an Edge Function or Cloudflare Worker proxy to keep API keys server-side.' },
              ].map((item) => (
                <div key={item.step} className="rounded-2xl bg-slate-900/80 border border-white/10 p-5">
                  <div className="text-xs font-mono font-bold text-emerald-400 mb-2">STEP {item.step}</div>
                  <h3 className="font-bold text-white mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-cyan-500/20 p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-cyan-400" /> {t.deploy.pwaTitle}
                </h2>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => copyText(OMNIX_MANIFEST)} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">
                    {t.deploy.copyManifest}
                  </button>
                  <button onClick={() => copyText(OMNIX_SW)} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200">
                    {t.deploy.copySw}
                  </button>
                  {activeProject && (
                    <button onClick={injectPwaToActive} className="px-3 py-1.5 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs">
                      {t.deploy.injectPwa}
                    </button>
                  )}
                </div>
              </div>
              <pre dir="ltr" className="text-xs bg-slate-950 border border-white/10 rounded-xl p-4 overflow-x-auto text-emerald-300 font-mono">
                {OMNIX_MANIFEST}
              </pre>
            </div>
          </div>
        )}

        {/* ================= SETTINGS ================= */}
        {view === 'settings' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-white">{t.settings.title}</h1>

            {/* AI Provider Settings */}
            <section className="rounded-2xl bg-slate-900/80 border border-white/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-emerald-400" /> {t.settings.aiTitle}
                </h2>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableLiveAi}
                    onChange={(e) => setSettings((s) => ({ ...s, enableLiveAi: e.target.checked }))}
                    className="accent-emerald-500 w-4 h-4"
                  />
                  {t.settings.enableLive}
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">{t.settings.provider}</label>
                  <select
                    value={settings.provider}
                    onChange={(e) => setSettings((s) => ({ ...s, provider: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                  >
                    <option value="gemini">Google Gemini</option>
                    <option value="openai">OpenAI Compatible</option>
                    <option value="openrouter">OpenRouter</option>
                    <option value="ollama">Local Ollama</option>
                    <option value="local">Local Rule Engine (Offline)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">{t.settings.model}</label>
                  <input
                    value={settings.model}
                    onChange={(e) => setSettings((s) => ({ ...s, model: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">{t.settings.apiKey}</label>
                <input
                  type="password"
                  value={settings.apiKey}
                  onChange={(e) => setSettings((s) => ({ ...s, apiKey: e.target.value }))}
                  placeholder="AIza... / sk-..."
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">{t.settings.baseUrl}</label>
                <input
                  value={settings.baseUrl}
                  onChange={(e) => setSettings((s) => ({ ...s, baseUrl: e.target.value }))}
                  placeholder="http://localhost:11434"
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleTestAi}
                  disabled={testingConn}
                  className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2"
                >
                  {testingConn ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {t.settings.testConn}
                </button>
                {connStatus && (
                  <span className={`text-xs ${connStatus.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {connStatus.msg}
                  </span>
                )}
              </div>
            </section>

            {/* Cloud Database Sync (Supabase) */}
            <section className="rounded-2xl bg-slate-900/80 border border-white/10 p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="font-bold text-white flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-cyan-400" /> {t.settings.cloudTitle}
                </h2>
                <button onClick={() => copyText(SUPABASE_SQL)} className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300">
                  {t.settings.copySql}
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <input
                  value={settings.supabaseUrl}
                  onChange={(e) => setSettings((s) => ({ ...s, supabaseUrl: e.target.value }))}
                  placeholder={t.settings.supabaseUrl}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                />
                <input
                  type="password"
                  value={settings.supabaseAnonKey}
                  onChange={(e) => setSettings((s) => ({ ...s, supabaseAnonKey: e.target.value }))}
                  placeholder={t.settings.supabaseKey}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={handlePushCloud} disabled={syncing} className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5">
                  <CloudUpload className="w-4 h-4" /> {t.settings.pushCloud}
                </button>
                <button onClick={handlePullCloud} disabled={syncing} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5">
                  <CloudDownload className="w-4 h-4" /> {t.settings.pullCloud}
                </button>
                {lastSyncAt && (
                  <span className="text-xs text-slate-400 ms-auto">{t.settings.lastSync} {lastSyncAt}</span>
                )}
              </div>
            </section>

            {/* Owner PIN */}
            <section className="rounded-2xl bg-slate-900/80 border border-white/10 p-6 space-y-3">
              <h2 className="font-bold text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-400" /> {t.settings.pinTitle}
              </h2>
              <div className="flex flex-wrap gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  value={newPinSetting}
                  onChange={(e) => setNewPinSetting(e.target.value)}
                  placeholder={t.settings.pinPlaceholder}
                  className="flex-1 min-w-[180px] bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                />
                <button onClick={handleSavePin} className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">
                  {t.settings.savePin}
                </button>
                {ownerPin && (
                  <button onClick={handleClearPin} className="px-4 py-2 rounded-xl bg-slate-800 text-rose-300 text-xs">
                    {t.settings.clearPin}
                  </button>
                )}
              </div>
            </section>

            {/* Local Backup */}
            <section className="rounded-2xl bg-slate-900/80 border border-white/10 p-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-purple-400" /> {t.settings.backupTitle}
              </h2>
              <div className="flex gap-2">
                <button onClick={handleExportBackup} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white">
                  {t.settings.exportBackup}
                </button>
                <label className="px-4 py-2 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-200 text-xs font-bold cursor-pointer">
                  {t.settings.importBackup}
                  <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
                </label>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
