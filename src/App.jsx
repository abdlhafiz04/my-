import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ShieldAlert,
  Clock,
  Lock,
  Unlock,
  Smartphone,
  Flame,
  BarChart3,
  Github,
  WifiOff,
  Wifi,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Brain,
  Wind,
  Calculator,
  Download,
  Upload,
  Copy,
  Check,
  EyeOff,
  Sliders,
  Zap,
  ExternalLink,
  Terminal,
  FileCode,
  ChevronRight
} from 'lucide-react';

// ==========================================
// DEFAULT INITIAL STATE & CONFIGURATION
// ==========================================
const STORAGE_KEY = 'screenguardian_abdelhafiz04_v1';

const DEFAULT_APPS = [
  { id: 'tiktok', name: 'TikTok / Reels', category: 'Social Media', icon: '📱', usedSeconds: 2700, limitMinutes: 45, strictBlock: true, color: 'rose' },
  { id: 'youtube', name: 'YouTube / Streaming', category: 'Video', icon: '▶️', usedSeconds: 1920, limitMinutes: 60, strictBlock: true, color: 'amber' },
  { id: 'instagram', name: 'Instagram / X', category: 'Social Media', icon: '📸', usedSeconds: 1500, limitMinutes: 30, strictBlock: true, color: 'purple' },
  { id: 'gaming', name: 'Mobile Gaming', category: 'Games', icon: '🎮', usedSeconds: 1200, limitMinutes: 40, strictBlock: true, color: 'indigo' },
  { id: 'whatsapp', name: 'WhatsApp / Telegram', category: 'Messaging', icon: '💬', usedSeconds: 900, limitMinutes: 60, strictBlock: false, color: 'emerald' },
  { id: 'browser', name: 'Web Browsing', category: 'Utility', icon: '🌐', usedSeconds: 600, limitMinutes: 90, strictBlock: false, color: 'cyan' },
];

const DEFAULT_WEEKLY_HISTORY = [
  { day: 'Mon', hours: 4.8, goal: 3.5, pickups: 64, lockouts: 3 },
  { day: 'Tue', hours: 3.9, goal: 3.5, pickups: 52, lockouts: 2 },
  { day: 'Wed', hours: 2.8, goal: 3.5, pickups: 38, lockouts: 0 },
  { day: 'Thu', hours: 4.2, goal: 3.5, pickups: 59, lockouts: 2 },
  { day: 'Fri', hours: 3.1, goal: 3.5, pickups: 41, lockouts: 1 },
  { day: 'Sat', hours: 5.1, goal: 3.5, pickups: 71, lockouts: 4 },
  { day: 'Sun', hours: 2.3, goal: 3.5, pickups: 29, lockouts: 1 },
];

const MINDFULNESS_PHRASES = [
  'I choose my real life and goals over mindless scrolling right now.',
  'My attention is my most valuable asset and I protect it fiercely.',
  'I am closing distractions to build my future with discipline.',
];

function formatTimeHMS(totalSec) {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
  }
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

function formatTimeHM(totalSec) {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  if (hrs > 0) return `${hrs}h ${mins}m`;
  return `${mins}m`;
}

export default function App() {
  // ==========================================
  // PERSISTENT STATE INITIALIZATION
  // ==========================================
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [swRegistered, setSwRegistered] = useState(false);

  // Core Screen Time State
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(180); // 3 hours default
  const [sessionLimitMinutes, setSessionLimitMinutes] = useState(30); // 30 mins continuous limit
  const [totalDailySeconds, setTotalDailySeconds] = useState(8820); // 2h 27m initial demo usage
  const [currentSessionSeconds, setCurrentSessionSeconds] = useState(1420); // 23m 40s current session
  const [isTracking, setIsTracking] = useState(true);
  const [activeAppId, setActiveAppId] = useState('tiktok');
  const [apps, setApps] = useState(DEFAULT_APPS);
  const [weeklyHistory] = useState(DEFAULT_WEEKLY_HISTORY);

  // Extreme Protection / Lockout Settings
  const [autoLockEnabled, setAutoLockEnabled] = useState(true);
  const [strictFrictionType, setStrictFrictionType] = useState('math'); // 'math' | 'phrase' | 'breathing'
  const [lockoutTriggered, setLockoutTriggered] = useState(false);
  const [lockoutReason, setLockoutReason] = useState('');
  const [snoozeUntilTimestamp, setSnoozeUntilTimestamp] = useState(0);
  const [lockoutCountToday, setLockoutCountToday] = useState(2);

  // Friction Challenge State inside Lockout Overlay
  const [selectedChallengeTab, setSelectedChallengeTab] = useState('math');
  const [mathQuestion, setMathQuestion] = useState({ a: 47, b: 19, c: 138, answer: 1031 });
  const [mathInput, setMathInput] = useState('');
  const [phraseTarget, setPhraseTarget] = useState(MINDFULNESS_PHRASES[0]);
  const [phraseInput, setPhraseInput] = useState('');
  const [breathingSecondsLeft, setBreathingSecondsLeft] = useState(30);
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [challengeError, setChallengeError] = useState('');

  // Focus / Pomodoro State
  const [focusDurationMinutes, setFocusDurationMinutes] = useState(25);
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(25 * 60);
  const [isFocusRunning, setIsFocusRunning] = useState(false);
  const [focusDistractionsBlocked, setFocusDistractionsBlocked] = useState(4);
  const [focusSessionsCompleted, setFocusSessionsCompleted] = useState(3);
  const [focusTaskTitle, setFocusTaskTitle] = useState('Deep Coding & Architecture Session');

  // Add New App Modal / Form
  const [newAppName, setNewAppName] = useState('');
  const [newAppCategory, setNewAppCategory] = useState('Social Media');
  const [newAppLimit, setNewAppLimit] = useState(30);

  // Notification Toast & Copy feedback
  const [toast, setToast] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');
  const fileInputRef = useRef(null);

  const showToast = useCallback((message, type = 'emerald') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }, []);

  // ==========================================
  // LOAD & SAVE TO LOCALSTORAGE (OFFLINE ENGINE)
  // ==========================================
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.dailyGoalMinutes) setDailyGoalMinutes(parsed.dailyGoalMinutes);
        if (parsed.sessionLimitMinutes) setSessionLimitMinutes(parsed.sessionLimitMinutes);
        if (typeof parsed.totalDailySeconds === 'number') setTotalDailySeconds(parsed.totalDailySeconds);
        if (typeof parsed.currentSessionSeconds === 'number') setCurrentSessionSeconds(parsed.currentSessionSeconds);
        if (Array.isArray(parsed.apps)) setApps(parsed.apps);
        if (typeof parsed.autoLockEnabled === 'boolean') setAutoLockEnabled(parsed.autoLockEnabled);
        if (parsed.strictFrictionType) setStrictFrictionType(parsed.strictFrictionType);
        if (typeof parsed.lockoutCountToday === 'number') setLockoutCountToday(parsed.lockoutCountToday);
        if (typeof parsed.focusSessionsCompleted === 'number') setFocusSessionsCompleted(parsed.focusSessionsCompleted);
      }
    } catch (e) {
      console.error('Failed to load offline state:', e);
    }

    // Register Service Worker for offline PWA support
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('./sw.js')
        .then(() => setSwRegistered(true))
        .catch(() => setSwRegistered(false));
    }
  }, []);

  useEffect(() => {
    try {
      const payload = {
        dailyGoalMinutes,
        sessionLimitMinutes,
        totalDailySeconds,
        currentSessionSeconds,
        apps,
        autoLockEnabled,
        strictFrictionType,
        lockoutCountToday,
        focusSessionsCompleted,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error('Error saving offline state:', e);
    }
  }, [
    dailyGoalMinutes,
    sessionLimitMinutes,
    totalDailySeconds,
    currentSessionSeconds,
    apps,
    autoLockEnabled,
    strictFrictionType,
    lockoutCountToday,
    focusSessionsCompleted,
  ]);

  // Listen to Online / Offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('Back online! Local changes remain safely synced in browser storage.', 'emerald');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('Offline Mode Active — ScreenGuardian works 100% offline!', 'amber');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  // ==========================================
  // GENERATE HARD MATH CHALLENGE
  // ==========================================
  const generateMathChallenge = useCallback(() => {
    const a = Math.floor(Math.random() * 45) + 18;
    const b = Math.floor(Math.random() * 19) + 11;
    const c = Math.floor(Math.random() * 120) + 45;
    setMathQuestion({ a, b, c, answer: a * b + c });
    setMathInput('');
    setChallengeError('');
  }, []);

  const triggerHardLockout = useCallback(
    (reasonText) => {
      generateMathChallenge();
      const randomPhrase = MINDFULNESS_PHRASES[Math.floor(Math.random() * MINDFULNESS_PHRASES.length)];
      setPhraseTarget(randomPhrase);
      setPhraseInput('');
      setBreathingSecondsLeft(30);
      setIsBreathingActive(false);
      setSelectedChallengeTab(strictFrictionType);
      setLockoutReason(reasonText);
      setLockoutTriggered(true);
      setLockoutCountToday((prev) => prev + 1);
    },
    [generateMathChallenge, strictFrictionType]
  );

  // ==========================================
  // REAL-TIME SCREEN TIME TICKER & BLOCKER ENGINE
  // ==========================================
  useEffect(() => {
    if (!isTracking || lockoutTriggered) return;

    const timer = setInterval(() => {
      setTotalDailySeconds((prev) => prev + 1);
      setCurrentSessionSeconds((prev) => prev + 1);

      if (activeAppId) {
        setApps((prevApps) =>
          prevApps.map((app) =>
            app.id === activeAppId ? { ...app, usedSeconds: app.usedSeconds + 1 } : app
          )
        );
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isTracking, lockoutTriggered, activeAppId]);

  // Threshold monitor (runs cleanly outside setState updaters)
  useEffect(() => {
    if (!isTracking || lockoutTriggered || !autoLockEnabled) return;
    if (Date.now() <= snoozeUntilTimestamp) return;

    const dailyGoalSec = dailyGoalMinutes * 60;
    const sessionLimitSec = sessionLimitMinutes * 60;

    if (totalDailySeconds >= dailyGoalSec) {
      triggerHardLockout(
        `Daily Screen Goal Exceeded (${formatTimeHM(totalDailySeconds)} / ${formatTimeHM(dailyGoalSec)})`
      );
      return;
    }

    if (currentSessionSeconds >= sessionLimitSec) {
      triggerHardLockout(
        `Continuous Phone Session Limit Reached (${sessionLimitMinutes} mins non-stop usage)`
      );
      return;
    }

    const activeApp = apps.find((a) => a.id === activeAppId);
    if (activeApp && activeApp.strictBlock && activeApp.usedSeconds >= activeApp.limitMinutes * 60) {
      triggerHardLockout(
        `${activeApp.name} App Limit Exceeded (${activeApp.limitMinutes}m daily cap reached)`
      );
    }
  }, [
    isTracking,
    lockoutTriggered,
    autoLockEnabled,
    snoozeUntilTimestamp,
    totalDailySeconds,
    dailyGoalMinutes,
    currentSessionSeconds,
    sessionLimitMinutes,
    apps,
    activeAppId,
    triggerHardLockout,
  ]);

  // ==========================================
  // POMODORO FOCUS TIMER ENGINE
  // ==========================================
  useEffect(() => {
    if (!isFocusRunning) return;
    const interval = setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsFocusRunning(false);
          setFocusSessionsCompleted((c) => c + 1);
          showToast('Focus Session Completed! Great discipline!', 'emerald');
          return focusDurationMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isFocusRunning, focusDurationMinutes, showToast]);

  // ==========================================
  // BREATHING CHALLENGE COUNTDOWN
  // ==========================================
  useEffect(() => {
    if (!lockoutTriggered || !isBreathingActive) return;
    const interval = setInterval(() => {
      setBreathingSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsBreathingActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutTriggered, isBreathingActive]);

  const dailyGoalSeconds = dailyGoalMinutes * 60;
  const budgetPercentage = Math.min(100, Math.round((totalDailySeconds / dailyGoalSeconds) * 100));
  const sessionPercentage = Math.min(
    100,
    Math.round((currentSessionSeconds / (sessionLimitMinutes * 60)) * 100)
  );

  const statusColor = useMemo(() => {
    if (budgetPercentage >= 100) return 'rose';
    if (budgetPercentage >= 80) return 'amber';
    return 'emerald';
  }, [budgetPercentage]);

  // ==========================================
  // UNLOCK / SNOOZE HANDLERS
  // ==========================================
  const handleUnlockAttempt = (snoozeMinutes = 5) => {
    setChallengeError('');
    if (selectedChallengeTab === 'math') {
      if (parseInt(mathInput.trim(), 10) !== mathQuestion.answer) {
        setChallengeError('Incorrect math result. Calculate carefully to override lockout.');
        return;
      }
    } else if (selectedChallengeTab === 'phrase') {
      if (phraseInput.trim().toLowerCase() !== phraseTarget.toLowerCase()) {
        setChallengeError('Please type the exact commitment sentence above without typos.');
        return;
      }
    } else if (selectedChallengeTab === 'breathing') {
      if (breathingSecondsLeft > 0) {
        setChallengeError(`Complete the remaining ${breathingSecondsLeft}s of mindful breathing first.`);
        return;
      }
    }

    setSnoozeUntilTimestamp(Date.now() + snoozeMinutes * 60 * 1000);
    setLockoutTriggered(false);
    setCurrentSessionSeconds(0);
    showToast('Emergency 5-Min Snooze Granted. Stay mindful!', 'amber');
  };

  const handleCloseAppAndRest = () => {
    setIsTracking(false);
    setCurrentSessionSeconds(0);
    setLockoutTriggered(false);
    showToast('Phone usage paused & session reset. Enjoy your offline break!', 'emerald');
  };

  // ==========================================
  // SIMULATE EXTREME USAGE SPIKE
  // ==========================================
  const simulateUsageSpike = (minutesToAdd) => {
    const addedSec = minutesToAdd * 60;
    const nextTotal = totalDailySeconds + addedSec;
    const nextSession = currentSessionSeconds + addedSec;
    setTotalDailySeconds(nextTotal);
    setCurrentSessionSeconds(nextSession);

    if (activeAppId) {
      setApps((prev) =>
        prev.map((a) => (a.id === activeAppId ? { ...a, usedSeconds: a.usedSeconds + addedSec } : a))
      );
    }

    if (nextTotal >= dailyGoalMinutes * 60) {
      triggerHardLockout(
        `Extreme Usage Spike Detected! Daily Goal of ${formatTimeHM(dailyGoalMinutes * 60)} Exceeded.`
      );
    } else if (nextSession >= sessionLimitMinutes * 60) {
      triggerHardLockout(
        `Continuous Session Limit (${sessionLimitMinutes}m) Exceeded After Usage Spike.`
      );
    } else {
      showToast(`Simulated +${minutesToAdd}m usage spike.`, 'amber');
    }
  };

  // ==========================================
  // EXPORT / IMPORT BACKUP JSON
  // ==========================================
  const handleExportData = () => {
    const dataStr = localStorage.getItem(STORAGE_KEY) || JSON.stringify({ dailyGoalMinutes, apps });
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `screenguardian-abdelhafiz04-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Offline backup JSON exported!', 'emerald');
  };

  const handleImportData = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed.dailyGoalMinutes) setDailyGoalMinutes(parsed.dailyGoalMinutes);
        if (parsed.sessionLimitMinutes) setSessionLimitMinutes(parsed.sessionLimitMinutes);
        if (typeof parsed.totalDailySeconds === 'number') setTotalDailySeconds(parsed.totalDailySeconds);
        if (Array.isArray(parsed.apps)) setApps(parsed.apps);
        showToast('Backup restored into offline storage!', 'emerald');
      } catch {
        showToast('Invalid JSON backup file.', 'rose');
      }
    };
    reader.readAsText(file);
  };

  const copyToClipboard = async (text, keyName) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        textArea.style.top = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      } catch (fallbackErr) {
        console.warn('Copy fallback failed:', fallbackErr);
      }
    }
    setCopiedKey(keyName);
    showToast('Copied to clipboard!', 'emerald');
    setTimeout(() => setCopiedKey(''), 2500);
  };

  // Download single-file standalone offline index.html for instant GitHub Pages hosting
  const handleDownloadStandaloneHtml = () => {
    const standaloneHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#070b12" />
  <title>ScreenGuardian Pro — @abdelhafiz04</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#070b12] text-slate-100 min-h-screen font-sans p-4 md:p-8">
  <div class="max-w-xl mx-auto space-y-6">
    <header class="flex items-center justify-between border-b border-slate-800 pb-4">
      <div>
        <h1 class="text-xl font-extrabold text-emerald-400">ScreenGuardian Pro</h1>
        <p class="text-xs text-slate-400">GitHub: @abdelhafiz04 • 100% Offline PWA</p>
      </div>
      <button onclick="triggerLock()" class="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white">Lock App Now</button>
    </header>
    <div class="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-center space-y-4">
      <p class="text-xs uppercase tracking-widest text-slate-400">Active Screen Time Today</p>
      <div id="timerDisplay" class="text-5xl font-black text-white font-mono">00:00</div>
      <div class="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
        <div id="progressBar" class="bg-emerald-400 h-full transition-all" style="width: 0%"></div>
      </div>
      <p id="goalStatus" class="text-xs text-slate-400">Goal: ${dailyGoalMinutes} mins</p>
    </div>
  </div>
  <div id="lockOverlay" class="fixed inset-0 bg-rose-950/95 z-50 hidden flex-col items-center justify-center p-6 text-center">
    <h2 class="text-3xl font-extrabold text-white mb-2">SCREEN GOAL EXCEEDED</h2>
    <p class="text-rose-200 max-w-md mb-6">Extreme usage detected for @abdelhafiz04. Close the app and rest!</p>
    <button onclick="unlockApp()" class="px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-extrabold">Reset & Take Offline Break</button>
  </div>
  <script>
    let used = Number(localStorage.getItem('sg_used_sec')) || 0;
    const goalSec = ${dailyGoalMinutes * 60};
    function updateUI() {
      const m = String(Math.floor(used / 60)).padStart(2, '0');
      const s = String(used % 60).padStart(2, '0');
      document.getElementById('timerDisplay').textContent = m + ':' + s;
      const pct = Math.min(100, Math.round((used / goalSec) * 100));
      document.getElementById('progressBar').style.width = pct + '%';
      if (used >= goalSec) triggerLock();
    }
    function triggerLock() {
      document.getElementById('lockOverlay').classList.remove('hidden');
      document.getElementById('lockOverlay').classList.add('flex');
    }
    function unlockApp() {
      used = 0;
      localStorage.setItem('sg_used_sec', 0);
      document.getElementById('lockOverlay').classList.add('hidden');
      document.getElementById('lockOverlay').classList.remove('flex');
      updateUI();
    }
    setInterval(() => { used++; localStorage.setItem('sg_used_sec', used); updateUI(); }, 1000);
    updateUI();
  </script>
</body>
</html>`;
    const blob = new Blob([standaloneHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded standalone offline index.html for GitHub Pages!', 'emerald');
  };

  // Add new custom tracked app
  const handleAddApp = (e) => {
    e.preventDefault();
    if (!newAppName.trim()) return;
    const newEntry = {
      id: 'app_' + Date.now(),
      name: newAppName.trim(),
      category: newAppCategory,
      icon: '⚡',
      usedSeconds: 0,
      limitMinutes: Number(newAppLimit) || 30,
      strictBlock: true,
      color: 'emerald',
    };
    setApps((prev) => [newEntry, ...prev]);
    setNewAppName('');
    showToast(`Added "${newEntry.name}" with ${newEntry.limitMinutes}m hard cap.`, 'emerald');
  };

  // ==========================================
  // GITHUB PAGES & PWA ASSETS FOR abdelhafiz04
  // ==========================================
  const gitCommands = `# 1. Initialize local repository for abdelhafiz04
git init
git add .
git commit -m "Deploy ScreenGuardian Offline PWA for abdelhafiz04"

# 2. Link to your GitHub account (abdelhafiz04)
git branch -M main
git remote add origin https://github.com/abdelhafiz04/screen-guardian-pwa.git
git push -u origin main

# 3. Deploy to GitHub Pages (or let .github/workflows/deploy.yml auto-deploy!)
npm run deploy
# Live URL: https://abdelhafiz04.github.io/screen-guardian-pwa/`;

  const serviceWorkerCode = `// sw.js - Offline-First Service Worker for abdelhafiz04/screen-guardian-pwa
const CACHE_NAME = 'screenguardian-abdelhafiz04-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});`;

  const manifestJsonCode = `{
  "name": "ScreenGuardian Pro — abdelhafiz04",
  "short_name": "ScreenGuardian",
  "start_url": "/screen-guardian-pwa/index.html",
  "scope": "/screen-guardian-pwa/",
  "display": "standalone",
  "background_color": "#090d16",
  "theme_color": "#10b981",
  "orientation": "portrait",
  "icons": [
    {
      "src": "icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}`;

  // Circular SVG Gauge Calculations
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (budgetPercentage / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200 pb-24 md:pb-12">
      {/* =================================================================== */}
      {/* FULL-SCREEN HARD LOCKOUT INTERVENTION OVERLAY (EXTREME BLOCKER)     */}
      {/* =================================================================== */}
      {lockoutTriggered && (
        <div className="fixed inset-0 z-50 bg-[#05070c]/95 backdrop-blur-xl flex flex-col items-center justify-center p-4 overflow-y-auto animate-fadeIn">
          <div className="max-w-lg w-full bg-slate-900/90 border-2 border-rose-500/60 rounded-3xl p-6 md:p-8 shadow-[0_0_80px_rgba(244,63,94,0.35)] relative">
            <div className="flex items-center justify-between mb-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40">
                <ShieldAlert className="w-4 h-4 animate-pulse text-rose-400" />
                Extreme Usage Intervention Active
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Lockout #{lockoutCountToday} Today
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mb-2">
              App Closed & Screen Locked
            </h2>
            <p className="text-rose-300/90 text-sm font-medium bg-rose-950/50 border border-rose-500/30 rounded-xl p-3 mb-6">
              {lockoutReason || 'You have exceeded your configured screen time threshold.'}
            </p>

            <button
              onClick={handleCloseAppAndRest}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold text-base shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2.5 transition transform active:scale-[0.99] mb-6"
            >
              <EyeOff className="w-5 h-5" />
              Close App Now & Take an Offline Break (Recommended)
            </button>

            <div className="border-t border-slate-800 pt-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                  Emergency 5-Min Snooze Requires Friction Challenge:
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-4 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
                <button
                  onClick={() => {
                    setSelectedChallengeTab('math');
                    setChallengeError('');
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    selectedChallengeTab === 'math'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Calculator className="w-3.5 h-3.5" />
                  Hard Math
                </button>
                <button
                  onClick={() => {
                    setSelectedChallengeTab('phrase');
                    setChallengeError('');
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    selectedChallengeTab === 'phrase'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Brain className="w-3.5 h-3.5" />
                  Pledge
                </button>
                <button
                  onClick={() => {
                    setSelectedChallengeTab('breathing');
                    setChallengeError('');
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    selectedChallengeTab === 'breathing'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5" />
                  30s Breath
                </button>
              </div>

              {selectedChallengeTab === 'math' && (
                <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 mb-4">
                  <p className="text-xs text-slate-400 mb-2">
                    Solve this arithmetic problem without a calculator to prove conscious intent:
                  </p>
                  <div className="text-xl font-mono font-bold text-amber-300 text-center py-2 bg-slate-900 rounded-xl border border-slate-800 mb-3">
                    ({mathQuestion.a} × {mathQuestion.b}) + {mathQuestion.c} = ?
                  </div>
                  <input
                    type="number"
                    value={mathInput}
                    onChange={(e) => setMathInput(e.target.value)}
                    placeholder="Enter exact numerical answer..."
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-sm focus:outline-none focus:border-rose-500"
                  />
                </div>
              )}

              {selectedChallengeTab === 'phrase' && (
                <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 mb-4">
                  <p className="text-xs text-slate-400 mb-2">
                    Type the following mindfulness pledge verbatim:
                  </p>
                  <div className="text-xs font-medium text-amber-200 bg-slate-900 p-3 rounded-xl border border-slate-800 mb-3 select-none">
                    "{phraseTarget}"
                  </div>
                  <input
                    type="text"
                    value={phraseInput}
                    onChange={(e) => setPhraseInput(e.target.value)}
                    onPaste={(e) => e.preventDefault()}
                    placeholder="Type the pledge above (copy/paste disabled)..."
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-rose-500"
                  />
                </div>
              )}

              {selectedChallengeTab === 'breathing' && (
                <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 mb-4 text-center">
                  <p className="text-xs text-slate-400 mb-3">
                    Inhale slowly for 4 seconds, hold for 4 seconds, exhale for 4 seconds.
                  </p>
                  <div className="flex flex-col items-center justify-center my-2">
                    <div
                      className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all duration-1000 ${
                        isBreathingActive
                          ? 'scale-110 border-cyan-400 bg-cyan-500/20 shadow-[0_0_30px_rgba(34,211,238,0.3)]'
                          : 'border-slate-700 bg-slate-900'
                      }`}
                    >
                      <span className="text-xl font-mono font-bold text-cyan-300">
                        {breathingSecondsLeft}s
                      </span>
                    </div>
                  </div>
                  {breathingSecondsLeft > 0 ? (
                    <button
                      onClick={() => setIsBreathingActive(true)}
                      disabled={isBreathingActive}
                      className="mt-2 px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-semibold hover:bg-cyan-500/30"
                    >
                      {isBreathingActive ? 'Breathe deeply...' : 'Start 30s Breathing Timer'}
                    </button>
                  ) : (
                    <p className="text-xs text-emerald-400 font-semibold mt-2">
                      ✓ Breathing complete! You may now unlock if needed.
                    </p>
                  )}
                </div>
              )}

              {challengeError && (
                <p className="text-xs text-rose-400 font-medium mb-3 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {challengeError}
                </p>
              )}

              <button
                onClick={() => handleUnlockAttempt(5)}
                className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center justify-center gap-2 transition"
              >
                <Unlock className="w-4 h-4 text-amber-400" />
                Verify Challenge & Snooze Lockout for 5 Minutes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TOP BAR / OFFLINE PWA & GITHUB STATUS HEADER                        */}
      {/* =================================================================== */}
      <header className="sticky top-0 z-30 bg-[#070b12]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <ShieldAlert className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white">
                  ScreenGuardian <span className="text-emerald-400">Pro</span>
                </h1>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-emerald-300 border border-slate-700">
                  @abdelhafiz04
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Extreme Phone Usage Blocker & Offline-First Digital Wellbeing PWA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                isOnline
                  ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-950/70 border-amber-500/40 text-amber-300'
              }`}
            >
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {swRegistered ? 'Offline-Ready PWA (SW Active)' : 'Offline-Ready PWA (Synced)'}
                  </span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                  <span>Working 100% Offline</span>
                </>
              )}
            </div>

            <button
              onClick={() =>
                triggerHardLockout(
                  'Manual Extreme Lockout Triggered — Testing App Blocker & Friction Shield'
                )
              }
              className="px-3.5 py-1.5 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock App Now</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-slate-800/50">
          {[
            { id: 'dashboard', label: 'Live Blocker & Goal', icon: Clock },
            { id: 'apps', label: 'App Limits & Rules', icon: Smartphone },
            { id: 'focus', label: 'Strict Focus Mode', icon: Flame },
            { id: 'analytics', label: 'Usage Analytics', icon: BarChart3 },
            { id: 'github', label: 'abdelhafiz04 GitHub & Offline URL', icon: Github },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  active
                    ? 'border-emerald-400 text-emerald-400 bg-emerald-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-6 right-6 z-40 max-w-sm bg-slate-900 border border-emerald-500/50 text-slate-100 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-medium">{toast.message}</span>
        </div>
      )}

      {/* =================================================================== */}
      {/* MAIN CONTENT CONTAINER                                              */}
      {/* =================================================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-emerald-950/70 via-slate-900 to-teal-950/70 border border-emerald-500/30 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mt-0.5">
                  <Github className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      Configured for GitHub User: abdelhafiz04
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                      100% Offline LocalStorage Engine
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1">
                    Your target live PWA link:{' '}
                    <span className="font-mono text-emerald-300 underline">
                      https://abdelhafiz04.github.io/screen-guardian-pwa/
                    </span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto">
                <button
                  onClick={() => setActiveTab('github')}
                  className="w-full md:w-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition"
                >
                  <span>View GitHub Hosting & Link Setup</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-3xl p-6 flex flex-col items-center justify-between relative overflow-hidden">
                <div className="w-full flex items-center justify-between mb-2">
                  <div>
                    <h2 className="text-base font-bold text-white">Daily Screen Time Budget</h2>
                    <p className="text-xs text-slate-400">
                      Auto-closes app when daily goal is reached
                    </p>
                  </div>
                  <button
                    onClick={() => setIsTracking(!isTracking)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
                      isTracking
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {isTracking ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> Tracking Live
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" /> Paused
                      </>
                    )}
                  </button>
                </div>

                <div className="relative my-4 flex items-center justify-center">
                  <svg className="w-56 h-56 -rotate-90 transform" viewBox="0 0 200 200">
                    <circle
                      cx="100"
                      cy="100"
                      r={radius}
                      stroke="currentColor"
                      strokeWidth="14"
                      fill="transparent"
                      className="text-slate-800"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r={radius}
                      stroke="currentColor"
                      strokeWidth="14"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                      className={`transition-all duration-500 ${
                        statusColor === 'rose'
                          ? 'text-rose-500'
                          : statusColor === 'amber'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                    <span
                      className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1 ${
                        statusColor === 'rose'
                          ? 'bg-rose-500/20 text-rose-300'
                          : statusColor === 'amber'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {budgetPercentage}% Used
                    </span>
                    <div className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                      {formatTimeHMS(totalDailySeconds)}
                    </div>
                    <span className="text-xs text-slate-400 mt-1">
                      of {formatTimeHM(dailyGoalSeconds)} Daily Goal
                    </span>
                  </div>
                </div>

                <div className="w-full space-y-2.5 pt-2 border-t border-slate-800/80">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center">
                    Simulate Extreme Usage or Test Auto-Closing
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => simulateUsageSpike(15)}
                      className="py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
                    >
                      +15m Spike
                    </button>
                    <button
                      onClick={() => simulateUsageSpike(45)}
                      className="py-2 px-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-semibold border border-amber-500/30 transition"
                    >
                      +45m Extreme
                    </button>
                    <button
                      onClick={() =>
                        triggerHardLockout(
                          'Goal Overrun Simulation — Closing Active App Immediately!'
                        )
                      }
                      className="py-2 px-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold border border-rose-500/40 transition"
                    >
                      Force Lockout
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                        <Zap className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">
                          Continuous Session Anti-Doomscroll Guard
                        </h3>
                        <p className="text-xs text-slate-400">
                          Interrupts & locks phone if you use it non-stop without a break
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setCurrentSessionSeconds(0);
                        showToast('Continuous session timer reset to 0m!', 'emerald');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-1.5 border border-slate-700"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Session
                    </button>
                  </div>

                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">
                      Active Uninterrupted Session:{' '}
                      <strong className="font-mono text-white">
                        {formatTimeHMS(currentSessionSeconds)}
                      </strong>
                    </span>
                    <span className="font-mono text-amber-300">
                      Max Limit: {sessionLimitMinutes}m ({sessionPercentage}%)
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 mb-4">
                    <div
                      className={`h-full transition-all duration-500 ${
                        sessionPercentage >= 90
                          ? 'bg-rose-500'
                          : sessionPercentage >= 70
                          ? 'bg-amber-400'
                          : 'bg-emerald-400'
                      }`}
                      style={{ width: `${sessionPercentage}%` }}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
                    <span className="text-xs text-slate-400">
                      Currently Active Tracked App:
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      {apps.slice(0, 4).map((app) => (
                        <button
                          key={app.id}
                          onClick={() => setActiveAppId(app.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                            activeAppId === app.id
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <span>{app.icon}</span>
                          <span>{app.name.split(' ')[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Sliders className="w-5 h-5 text-emerald-400" />
                      <h3 className="text-base font-bold text-white">
                        Screen Goal & Auto-Lock Configuration
                      </h3>
                    </div>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <span className="text-xs font-semibold text-slate-300">
                        Auto-Lock When Exceeded
                      </span>
                      <input
                        type="checkbox"
                        checked={autoLockEnabled}
                        onChange={(e) => setAutoLockEnabled(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all relative peer-checked:bg-emerald-500" />
                    </label>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-300">Daily Total Screen Goal</span>
                      <span className="text-emerald-400 font-mono">
                        {Math.floor(dailyGoalMinutes / 60)}h {dailyGoalMinutes % 60}m (
                        {dailyGoalMinutes} mins)
                      </span>
                    </div>
                    <input
                      type="range"
                      min="30"
                      max="480"
                      step="15"
                      value={dailyGoalMinutes}
                      onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                      className="w-full accent-emerald-400 bg-slate-950 h-2 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>Strict (30m)</span>
                      <span>Balanced (3h)</span>
                      <span>High (8h)</span>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5">
                      <span className="text-slate-300">
                        Max Continuous Phone Session (Extreme Usage Stopper)
                      </span>
                      <span className="text-amber-400 font-mono">{sessionLimitMinutes} mins</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="120"
                      step="5"
                      value={sessionLimitMinutes}
                      onChange={(e) => setSessionLimitMinutes(Number(e.target.value))}
                      className="w-full accent-amber-400 bg-slate-950 h-2 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                      <span>5m Sprint</span>
                      <span>30m Standard</span>
                      <span>120m Long</span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs text-slate-300 font-medium">
                      Required Unlock Friction Challenge:
                    </span>
                    <div className="flex items-center gap-2">
                      {[
                        { id: 'math', label: 'Hard Math' },
                        { id: 'phrase', label: 'Mindful Pledge' },
                        { id: 'breathing', label: '30s Breathing' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setStrictFrictionType(item.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                            strictFrictionType === item.id
                              ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                              : 'bg-slate-950 border-slate-800 text-slate-400'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'apps' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 h-fit">
                <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-emerald-400" />
                  Add App Blocker Rule
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Set strict daily caps for specific distracting apps.
                </p>
                <form onSubmit={handleAddApp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      App or Website Name
                    </label>
                    <input
                      type="text"
                      value={newAppName}
                      onChange={(e) => setNewAppName(e.target.value)}
                      placeholder="e.g., Snapchat, Netflix, Reddit"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Category
                    </label>
                    <select
                      value={newAppCategory}
                      onChange={(e) => setNewAppCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option>Social Media</option>
                      <option>Video</option>
                      <option>Games</option>
                      <option>Messaging</option>
                      <option>Utility</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Daily Hard Limit (Minutes): {newAppLimit}m
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="180"
                      step="5"
                      value={newAppLimit}
                      onChange={(e) => setNewAppLimit(e.target.value)}
                      className="w-full accent-emerald-400"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
                  >
                    Add App to Extreme Shield
                  </button>
                </form>
              </div>

              <div className="lg:col-span-2 space-y-4">
                {apps.map((app) => {
                  const limitSec = app.limitMinutes * 60;
                  const pct = Math.min(100, Math.round((app.usedSeconds / limitSec) * 100));
                  const isOver = app.usedSeconds >= limitSec;
                  return (
                    <div
                      key={app.id}
                      className={`bg-slate-900/70 border rounded-2xl p-5 transition ${
                        isOver
                          ? 'border-rose-500/50 bg-rose-950/10'
                          : activeAppId === app.id
                          ? 'border-emerald-500/40'
                          : 'border-slate-800'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl p-2.5 rounded-2xl bg-slate-950 border border-slate-800">
                            {app.icon}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-white text-sm">{app.name}</h4>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                                {app.category}
                              </span>
                              {isOver && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                                  BLOCKED / OVER LIMIT
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 font-mono mt-0.5">
                              Used: {formatTimeHMS(app.usedSeconds)} / Limit: {app.limitMinutes}m (
                              {pct}%)
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setActiveAppId(app.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                              activeAppId === app.id
                                ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold'
                                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                            }`}
                          >
                            {activeAppId === app.id ? 'Active Now' : 'Track'}
                          </button>

                          <button
                            onClick={() => {
                              setApps((prev) =>
                                prev.map((item) =>
                                  item.id === app.id
                                    ? { ...item, strictBlock: !item.strictBlock }
                                    : item
                                )
                              );
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                              app.strictBlock
                                ? 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                                : 'bg-slate-950 border-slate-800 text-slate-400'
                            }`}
                          >
                            {app.strictBlock ? 'Hard Close ON' : 'Warning Only'}
                          </button>
                        </div>
                      </div>

                      <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 mb-3">
                        <div
                          className={`h-full transition-all duration-300 ${
                            pct >= 100
                              ? 'bg-rose-500'
                              : pct >= 80
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                          <span>Adjust Cap:</span>
                          {[15, 30, 45, 60, 90].map((mins) => (
                            <button
                              key={mins}
                              onClick={() =>
                                setApps((prev) =>
                                  prev.map((item) =>
                                    item.id === app.id ? { ...item, limitMinutes: mins } : item
                                  )
                                )
                              }
                              className={`px-2 py-0.5 rounded border text-[11px] font-mono ${
                                app.limitMinutes === mins
                                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                  : 'bg-slate-950 border-slate-800 text-slate-400'
                              }`}
                            >
                              {mins}m
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() =>
                            setApps((prev) => prev.filter((item) => item.id !== app.id))
                          }
                          className="text-slate-500 hover:text-rose-400 transition"
                          title="Remove App"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'focus' && (
          <div className="max-w-3xl mx-auto bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-xs font-bold mb-4">
              <Flame className="w-4 h-4" />
              Deep Focus Isolation Mode
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
              Zero-Phone Focus Lockdown
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto mb-6">
              Lock out social feeds and entertainment while completing high-priority study or engineering sprints.
            </p>

            <div className="max-w-md mx-auto mb-6">
              <input
                type="text"
                value={focusTaskTitle}
                onChange={(e) => setFocusTaskTitle(e.target.value)}
                className="w-full text-center px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 font-semibold text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="text-5xl sm:text-7xl font-mono font-extrabold text-white tracking-wider my-8">
              {String(Math.floor(focusSecondsLeft / 60)).padStart(2, '0')}:
              {String(focusSecondsLeft % 60).padStart(2, '0')}
            </div>

            <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
              {[15, 25, 45, 60, 90].map((mins) => (
                <button
                  key={mins}
                  onClick={() => {
                    setIsFocusRunning(false);
                    setFocusDurationMinutes(mins);
                    setFocusSecondsLeft(mins * 60);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                    focusDurationMinutes === mins
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {mins} Mins
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center gap-4 mb-8">
              <button
                onClick={() => setIsFocusRunning(!isFocusRunning)}
                className="px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition"
              >
                {isFocusRunning ? (
                  <>
                    <Pause className="w-5 h-5" /> Pause Focus
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" /> Start Strict Focus Session
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setIsFocusRunning(false);
                  setFocusSecondsLeft(focusDurationMinutes * 60);
                }}
                className="p-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-800">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="text-2xl font-extrabold text-emerald-400 font-mono">
                  {focusSessionsCompleted}
                </div>
                <div className="text-xs text-slate-400 mt-1">Completed Sessions</div>
              </div>
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="text-2xl font-extrabold text-amber-400 font-mono">
                  {focusDistractionsBlocked}
                </div>
                <div className="text-xs text-slate-400 mt-1">Urges / Pickups Resisted</div>
              </div>
              <div className="col-span-2 sm:col-span-1 bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col items-center justify-center">
                <button
                  onClick={() => {
                    setFocusDistractionsBlocked((prev) => prev + 1);
                    showToast('Logged resisted distraction urge! Stay focused!', 'emerald');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold"
                >
                  + Log Resisted Urge
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
                <span className="text-xs text-slate-400">Today's Total Screen Time</span>
                <div className="text-2xl font-extrabold text-white font-mono mt-1">
                  {formatTimeHM(totalDailySeconds)}
                </div>
                <span className="text-[11px] text-emerald-400">
                  Target Goal: {formatTimeHM(dailyGoalSeconds)}
                </span>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
                <span className="text-xs text-slate-400">Auto-Lock Interventions Today</span>
                <div className="text-2xl font-extrabold text-rose-400 font-mono mt-1">
                  {lockoutCountToday} Blocks
                </div>
                <span className="text-[11px] text-slate-400">Protected from extreme scrolling</span>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
                <span className="text-xs text-slate-400">Weekly Average Screen Time</span>
                <div className="text-2xl font-extrabold text-amber-400 font-mono mt-1">
                  3.7 hrs/day
                </div>
                <span className="text-[11px] text-emerald-400">↓ 18% lower than last week</span>
              </div>
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
                <span className="text-xs text-slate-400">Offline Storage Status</span>
                <div className="text-lg font-extrabold text-emerald-400 mt-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-5 h-5" /> LocalStorage Active
                </div>
                <span className="text-[11px] text-slate-400">Zero cloud dependency</span>
              </div>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                <div>
                  <h3 className="text-base font-bold text-white">
                    7-Day Screen Time vs. Daily Goal ({(dailyGoalMinutes / 60).toFixed(1)}h)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Rose bars indicate days where extreme usage triggered automatic lockouts
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleExportData}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 border border-slate-700"
                  >
                    <Download className="w-4 h-4 text-emerald-400" />
                    Export Offline JSON
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 border border-slate-700"
                  >
                    <Upload className="w-4 h-4 text-cyan-400" />
                    Import Backup
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-7 gap-3 items-end h-52 pt-6 px-2 border-b border-slate-800">
                {weeklyHistory.map((item) => {
                  const heightPct = Math.min(100, Math.round((item.hours / 6) * 100));
                  const exceeded = item.hours > dailyGoalMinutes / 60;
                  return (
                    <div key={item.day} className="flex flex-col items-center h-full justify-end">
                      <span className="text-[11px] font-mono text-slate-300 mb-1">
                        {item.hours}h
                      </span>
                      <div
                        className={`w-full max-w-[42px] rounded-t-xl transition-all duration-500 ${
                          exceeded
                            ? 'bg-gradient-to-t from-rose-600 to-rose-400'
                            : 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="grid grid-cols-7 gap-3 pt-3 text-center">
                {weeklyHistory.map((item) => (
                  <div key={item.day}>
                    <div className="text-xs font-bold text-slate-300">{item.day}</div>
                    <div className="text-[10px] text-slate-500">{item.lockouts} locks</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'github' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-900 via-emerald-950/30 to-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                    <Github className="w-4 h-4" />
                    GitHub Pages + Offline PWA Infrastructure
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                    Host & Run Offline at <span className="text-emerald-400">@abdelhafiz04</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                    This application runs <strong>100% offline</strong> inside your browser using local persistence and a registered Service Worker. Push this repository to your GitHub account (<strong>abdelhafiz04</strong>) to publish automatically to GitHub Pages.
                  </p>
                </div>

                <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-3 min-w-[300px]">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                      Your GitHub Profile
                    </div>
                    <a
                      href="https://github.com/abdelhafiz04"
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-mono text-emerald-400 hover:underline flex items-center gap-1.5 mt-0.5"
                    >
                      https://github.com/abdelhafiz04
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <div className="border-t border-slate-800 pt-2">
                    <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                      Target GitHub Pages PWA Link
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <span className="text-xs font-mono text-amber-300 break-all">
                        https://abdelhafiz04.github.io/screen-guardian-pwa/
                      </span>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            'https://abdelhafiz04.github.io/screen-guardian-pwa/',
                            'liveUrl'
                          )
                        }
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0"
                        title="Copy URL"
                      >
                        {copiedKey === 'liveUrl' ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="border-t border-slate-800 pt-2.5">
                    <button
                      onClick={handleDownloadStandaloneHtml}
                      className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <Download className="w-4 h-4" />
                      Download Ready-to-Host index.html
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-emerald-400" />
                      1. Push to github.com/abdelhafiz04
                    </h3>
                    <button
                      onClick={() => copyToClipboard(gitCommands, 'git')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5"
                    >
                      {copiedKey === 'git' ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Commands
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mb-4">
                    Create a new repository named <code className="text-emerald-300">screen-guardian-pwa</code> on your GitHub account (<strong>abdelhafiz04</strong>), then run:
                  </p>
                  <pre className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
                    {gitCommands}
                  </pre>
                </div>

                <div className="mt-4 p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-1.5">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    How to Install on Your Phone for Offline Use:
                  </div>
                  <p className="text-slate-400">
                    1. Open the app in Chrome (Android) or Safari (iOS).
                  </p>
                  <p className="text-slate-400">
                    2. Tap <strong>"Add to Home Screen"</strong> or <strong>"Install App"</strong>.
                  </p>
                  <p className="text-slate-400">
                    3. Even with Airplane Mode ON, ScreenGuardian tracks your session and triggers the hard lock screen when you exceed your goal!
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-cyan-400" />
                      2. Offline Service Worker (sw.js)
                    </h3>
                    <button
                      onClick={() => copyToClipboard(serviceWorkerCode, 'sw')}
                      className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1"
                    >
                      {copiedKey === 'sw' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy sw.js
                    </button>
                  </div>
                  <pre className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-[11px] font-mono text-cyan-300 overflow-x-auto max-h-44">
                    {serviceWorkerCode}
                  </pre>
                </div>

                <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-amber-400" />
                      3. PWA Web Manifest (manifest.json)
                    </h3>
                    <button
                      onClick={() => copyToClipboard(manifestJsonCode, 'manifest')}
                      className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1"
                    >
                      {copiedKey === 'manifest' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      Copy manifest.json
                    </button>
                  </div>
                  <pre className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-[11px] font-mono text-amber-200 overflow-x-auto max-h-44">
                    {manifestJsonCode}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
