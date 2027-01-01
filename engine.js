const USERS_KEY = 'pylearn_users_v1';
const SESSION_KEY = 'pylearn_session_v1';
const GUEST_PROGRESS_KEY = 'pylearn_guest_progress_v1';

let pyodide = null;
let currentLesson = LESSONS[0];
let authMode = 'login'; // 'login' | 'register'
let currentUserEmail = loadSession(); 
let progress = loadUserProgress(currentUserEmail);

// عناصر الواجهة
const loadingOverlay = document.getElementById('loading-overlay');
const loadingStatus = document.getElementById('loading-status');
const lessonsNav = document.getElementById('lessons-nav');
const lessonTitle = document.getElementById('lesson-title');
const lessonStory = document.getElementById('lesson-story');
const lessonChallenge = document.getElementById('lesson-challenge');
const lessonStatusBadge = document.getElementById('lesson-status-badge');
const codeEditor = document.getElementById('code-editor');
const runBtn = document.getElementById('run-btn');
const clearBtn = document.getElementById('clear-btn');
const consoleOutput = document.getElementById('console-output');
const comicStage = document.getElementById('comic-stage');
const stageCount = document.getElementById('stage-count');
const xpCount = document.getElementById('xp-count');
const levelNum = document.getElementById('level-num');
const progressText = document.getElementById('progress-text');
const progressFill = document.getElementById('progress-fill');
const resetProgressBtn = document.getElementById('reset-progress-btn');
const toast = document.getElementById('toast');

// عناصر الحساب وتسجيل الدخول
const authModal = document.getElementById('auth-modal');
const openAuthBtn = document.getElementById('open-auth-btn');
const logoutBtn = document.getElementById('logout-btn');
const closeAuthModalBtn = document.getElementById('close-auth-modal');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const nameGroup = document.getElementById('name-group');
const dobGroup = document.getElementById('dob-group');
const authNameInput = document.getElementById('auth-name');
const authEmailInput = document.getElementById('auth-email');
const authDobInput = document.getElementById('auth-dob');
const authPasswordInput = document.getElementById('auth-password');
const authError = document.getElementById('auth-error');
const authSubmitBtn = document.getElementById('auth-submit-btn');
const userGreeting = document.getElementById('user-greeting');

function getUsersMap() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveUsersMap(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loadSession() {
  try {
    return localStorage.getItem(SESSION_KEY) || null;
  } catch {
    return null;
  }
}

function setSession(email) {
  if (email) {
    localStorage.setItem(SESSION_KEY, email);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
  currentUserEmail = email;
}

function defaultProgress() {
  return { xp: 0, completedLessons: [], codes: {} };
}

function loadUserProgress(email) {
  try {
    if (email) {
      const users = getUsersMap();
      if (users[email] && users[email].progress) {
        return { ...defaultProgress(), ...users[email].progress };
      }
    }
    const guest = localStorage.getItem(GUEST_PROGRESS_KEY);
    return guest ? { ...defaultProgress(), ...JSON.parse(guest) } : defaultProgress();
  } catch {
    return defaultProgress();
  }
}

function saveProgress() {
  progress.codes[currentLesson.id] = codeEditor.value;
  if (currentUserEmail) {
    const users = getUsersMap();
    if (users[currentUserEmail]) {
      users[currentUserEmail].progress = progress;
      saveUsersMap(users);
    }
  } else {
    localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(progress));
  }
}

function updateUserUI() {
  if (currentUserEmail) {
    const users = getUsersMap();
    const user = users[currentUserEmail];
    userGreeting.textContent = `👤 ${user ? user.name : currentUserEmail}`;
    openAuthBtn.textContent = 'تبديل الحساب';
    logoutBtn.classList.remove('hidden');
  } else {
    userGreeting.textContent = '👤 زائر (غير مسجل)';
    openAuthBtn.textContent = 'تسجيل الدخول';
    logoutBtn.classList.add('hidden');
  }
}

function openAuthModal(mode = 'login') {
  authMode = mode;
  authError.classList.add('hidden');
  authError.textContent = '';

  if (mode === 'login') {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    authTitle.textContent = 'تسجيل الدخول إلى pyLearn';
    authSubtitle.textContent = 'أدخل بريدك الإلكتروني وكلمة المرور لاستعادة تقدمك';
    nameGroup.classList.add('hidden');
    dobGroup.classList.add('hidden');
    authNameInput.required = false;
    authDobInput.required = false;
    authSubmitBtn.textContent = 'تسجيل الدخول 🚀';
  } else {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    authTitle.textContent = 'إنشاء حساب مبرمج جديد';
    authSubtitle.textContent = 'سجّل اسمك، بريدك الإلكتروني، تاريخ ميلادك، وكلمة مرور';
    nameGroup.classList.remove('hidden');
    dobGroup.classList.remove('hidden');
    authNameInput.required = true;
    authDobInput.required = true;
    authSubmitBtn.textContent = 'إنشاء الحساب وحفظ التقدم ✨';
  }

  authModal.classList.remove('hidden');
}

function closeAuthModal() {
  authModal.classList.add('hidden');
}

authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = authEmailInput.value.trim().toLowerCase();
  const password = authPasswordInput.value;
  const users = getUsersMap();

  if (authMode === 'register') {
    const name = authNameInput.value.trim();
    const dob = authDobInput.value;

    if (!name || !email || !dob || password.length < 4) {
      authError.textContent = 'يرجى تعبئة جميع الحقول (كلمة المرور 4 أحرف على الأقل).';
      authError.classList.remove('hidden');
      return;
    }

    if (users[email]) {
      authError.textContent = 'هذا البريد الإلكتروني مسجل مسبقاً، جرّب تسجيل الدخول.';
      authError.classList.remove('hidden');
      return;
    }

    // نقل تقدم الزائر الحالي إن وُجد إلى الحساب الجديد
    const startingProgress = {
      ...progress,
      codes: { ...progress.codes, [currentLesson.id]: codeEditor.value },
    };

    users[email] = {
      name,
      email,
      dob,
      password,
      createdAt: new Date().toISOString(),
      progress: startingProgress,
    };
    saveUsersMap(users);
    setSession(email);
    progress = loadUserProgress(email);
    updateUserUI();
    updateStatsUI();
    renderSidebar();
    closeAuthModal();
    showToast(`🎉 مرحباً بك يا ${name}! تم حفظ حسابك وتقدمك.`);
  } else {
    const user = users[email];
    if (!user || user.password !== password) {
      authError.textContent = 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
      authError.classList.remove('hidden');
      return;
    }

    setSession(email);
    progress = loadUserProgress(email);
    updateUserUI();
    updateStatsUI();
    selectLesson(currentLesson.id);
    closeAuthModal();
    showToast(`👋 أهلاً بعودتك يا ${user.name}!`);
  }
});

openAuthBtn.addEventListener('click', () => openAuthModal('login'));
closeAuthModalBtn.addEventListener('click', closeAuthModal);
tabLogin.addEventListener('click', () => openAuthModal('login'));
tabRegister.addEventListener('click', () => openAuthModal('register'));

logoutBtn.addEventListener('click', () => {
  saveProgress();
  setSession(null);
  progress = loadUserProgress(null);
  updateUserUI();
  updateStatsUI();
  selectLesson(currentLesson.id);
  showToast('تم تسجيل الخروج والعودة إلى وضع الزائر.');
});

function updateStatsUI() {
  xpCount.textContent = progress.xp;
  const level = Math.floor(progress.xp / 100) + 1;
  levelNum.textContent = level;

  const totalGradable = LESSONS.filter((l) => !l.isPlayground).length;
  const pct = Math.round((progress.completedLessons.length / totalGradable) * 100);
  progressText.textContent = `${pct}%`;
  progressFill.style.width = `${pct}%`;
}

function renderSidebar() {
  lessonsNav.innerHTML = '';
  LESSONS.forEach((lesson) => {
    const isCompleted = progress.completedLessons.includes(lesson.id);
    const btn = document.createElement('button');
    btn.className = `lesson-item ${lesson.id === currentLesson.id ? 'active' : ''} ${
      isCompleted ? 'completed' : ''
    }`;
    btn.innerHTML = `
      <span>${lesson.shortTitle}</span>
      <span class="lesson-check">${lesson.isPlayground ? '✨' : isCompleted ? '✅' : '⬜'}</span>
    `;
    btn.addEventListener('click', () => selectLesson(lesson.id));
    lessonsNav.appendChild(btn);
  });
}

function selectLesson(id) {
  const found = LESSONS.find((l) => l.id === id);
  if (!found) return;
  currentLesson = found;
  lessonTitle.textContent = found.title;
  lessonStory.textContent = found.story;
  lessonChallenge.textContent = found.challenge;
  codeEditor.value = progress.codes[found.id] ?? found.starterCode;

  const isCompleted = progress.completedLessons.includes(found.id);
  if (found.isPlayground) {
    lessonStatusBadge.className = 'status-badge passed';
    lessonStatusBadge.textContent = 'مساحة حرة للإبداع 🎨';
  } else if (isCompleted) {
    lessonStatusBadge.className = 'status-badge passed';
    lessonStatusBadge.textContent = 'مكتمل ✅';
  } else {
    lessonStatusBadge.className = 'status-badge pending';
    lessonStatusBadge.textContent = `المكافأة: +${found.xp} XP`;
  }

  consoleOutput.className = 'console-output';
  consoleOutput.textContent = 'في انتظار تشغيل المسرحية...';
  comicStage.innerHTML = `
    <div class="stage-empty">
      <span class="empty-emoji">🎬</span>
      <p>اضغط على <strong>"شغّل المسرحية ▶️"</strong> ليتحول كودك إلى قصة مصورة حيّة!</p>
    </div>`;
  stageCount.textContent = '0 مشاهد';

  renderSidebar();
}

codeEditor.addEventListener('input', () => {
  saveProgress();
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3200);
}

const AST_ANALYZER_PY = `
import ast, json

def analyze_code_ast(source):
    events = []
    try:
        tree = ast.parse(source)
    except SyntaxError as e:
        return json.dumps({
            "error": True,
            "lineno": e.lineno or 1,
            "msg": str(e.msg),
            "text": (e.text or "").strip(),
            "events": []
        }, ensure_ascii=False)

    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            targets = [ast.unparse(t) for t in node.targets] if hasattr(ast, 'unparse') else ["var"]
            events.append({
                "type": "Assign",
                "lineno": node.lineno,
                "detail": ", ".join(targets)
            })
        elif isinstance(node, ast.If):
            events.append({
                "type": "If",
                "lineno": node.lineno,
                "detail": ast.unparse(node.test) if hasattr(ast, 'unparse') else "condition"
            })
        elif isinstance(node, ast.For):
            events.append({
                "type": "For",
                "lineno": node.lineno,
                "detail": ast.unparse(node.iter) if hasattr(ast, 'unparse') else "loop"
            })
        elif isinstance(node, ast.While):
            events.append({
                "type": "While",
                "lineno": node.lineno,
                "detail": ast.unparse(node.test) if hasattr(ast, 'unparse') else "while"
            })
        elif isinstance(node, ast.FunctionDef):
            events.append({
                "type": "FunctionDef",
                "lineno": node.lineno,
                "detail": node.name
            })
        elif isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "print":
            events.append({
                "type": "Print",
                "lineno": node.lineno,
                "detail": "print()"
            })

    events.sort(key=lambda x: x["lineno"])
    return json.dumps({"error": False, "events": events}, ensure_ascii=False)
`;

function buildComicCard(event, index) {
  const map = {
    Assign: {
      avatar: '🎒',
      role: 'شنطة السفر (المتغيرات / القوائم / القواميس)',
      text: `حشوتُ قيمة جديدة داخل «${event.detail}» في السطر ${event.lineno}. جاهزة للاستخدام!`,
    },
    If: {
      avatar: '👮‍♂️',
      role: 'شرطي المرور (الشروط)',
      text: `قف عندك! في السطر ${event.lineno} أتحقق من الشرط التالي قبل أن أسمح لك بالمرور.`,
    },
    For: {
      avatar: '🐹',
      role: 'الهامستر السريع (حلقة For)',
      text: `بدأتُ الدوران السريع في العجلة بالسطر ${event.lineno} لتكرار الأوامر بلا كلل!`,
    },
    While: {
      avatar: '🐹',
      role: 'الهامستر السريع (حلقة While)',
      text: `سأظل أركض في السطر ${event.lineno} طالما الشرط ما زال صحيحاً!`,
    },
    FunctionDef: {
      avatar: '🏭',
      role: 'مصنع الدوال',
      text: `تم بناء خط إنتاج جديد باسم «${event.detail}» في السطر ${event.lineno}. جاهز للعمل عند الاستدعاء!`,
    },
    Print: {
      avatar: '📢',
      role: 'المذيع المتحمّس',
      text: `ميكروفون! في السطر ${event.lineno} سأصرخ بالمخرجات ليسمعها الجميع في شاشة Console.`,
    },
  };

  const info = map[event.type] || {
    avatar: '🤖',
    role: event.type,
    text: `تم تنفيذ أمر في السطر ${event.lineno}.`,
  };

  const card = document.createElement('div');
  card.className = 'comic-card';
  card.style.animationDelay = `${index * 0.08}s`;
  card.innerHTML = `
    <div class="comic-avatar">${info.avatar}</div>
    <div class="comic-bubble">
      <div class="comic-role">${info.role}</div>
      <div class="comic-text">${info.text}</div>
      <span class="comic-code-snippet">${escapeHtml(event.detail)}</span>
    </div>
  `;
  return card;
}

function renderJudgeError(lineno, msg, text) {
  comicStage.innerHTML = '';
  const card = document.createElement('div');
  card.className = 'comic-card judge-error';
  card.innerHTML = `
    <div class="comic-avatar">👨‍⚖️</div>
    <div class="comic-bubble">
      <div class="comic-role">القاضي الغضبان (خطأ نحوي - SyntaxError)</div>
      <div class="comic-text">
        مرفوووض! في <strong>السطر ${lineno}</strong> هناك جريمة لغوية ضد بايثون!
        يبدو أنك نسيت قوساً أو نقطتين <code>:</code> أو كتبت شيئاً أربكني.
      </div>
      <span class="comic-code-snippet">${escapeHtml(msg)} ${text ? '| ' + escapeHtml(text) : ''}</span>
    </div>
  `;
  comicStage.appendChild(card);
  stageCount.textContent = '1 حكم قضائي';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function runCode() {
  if (!pyodide) return;
  const code = codeEditor.value;

  if (!code.trim()) {
    consoleOutput.className = 'console-output error';
    consoleOutput.textContent = '⚠️ اكتب بعض الكود أولاً لتبدأ المسرحية!';
    return;
  }

  saveProgress();
  runBtn.disabled = true;
  runBtn.textContent = 'جاري العرض... ⏳';

  try {
    pyodide.globals.set('user_source_code', code);
    const astRaw = await pyodide.runPythonAsync('analyze_code_ast(user_source_code)');
    const astData = JSON.parse(astRaw);

    if (astData.error) {
      renderJudgeError(astData.lineno, astData.msg, astData.text);
      consoleOutput.className = 'console-output error';
      consoleOutput.textContent = `SyntaxError (Line ${astData.lineno}): ${astData.msg}`;
      return;
    }

    comicStage.innerHTML = '';
    if (astData.events.length === 0) {
      comicStage.innerHTML = `
        <div class="stage-empty">
          <span class="empty-emoji">🤔</span>
          <p>المسرح هادئ... أضف متغيراً أو شرطاً أو print() لتظهر الشخصيات!</p>
        </div>`;
    } else {
      astData.events.forEach((ev, idx) => {
        comicStage.appendChild(buildComicCard(ev, idx));
      });
    }
    stageCount.textContent = `${astData.events.length} مشاهد`;

    const runner = `
import sys, io
_buf = io.StringIO()
_old_stdout = sys.stdout
sys.stdout = _buf
_runtime_err = None
try:
    exec(user_source_code, {})
except Exception as e:
    _runtime_err = f"{type(e).__name__}: {e}"
finally:
    sys.stdout = _old_stdout
(_buf.getvalue(), _runtime_err)
`;
    const result = await pyodide.runPythonAsync(runner);
    const [output, runtimeErr] = result.toJs();

    if (runtimeErr) {
      consoleOutput.className = 'console-output error';
      consoleOutput.textContent = `❌ ${runtimeErr}`;
      return;
    }

    consoleOutput.className = 'console-output';
    consoleOutput.textContent = output || '✅ تم التنفيذ بنجاح (بدون مخرجات نصية).';

    if (!currentLesson.isPlayground) {
      const passed = currentLesson.validate({
        output,
        hasError: false,
        nodes: astData.events,
        code,
      });

      if (passed && !progress.completedLessons.includes(currentLesson.id)) {
        progress.completedLessons.push(currentLesson.id);
        progress.xp += currentLesson.xp;
        saveProgress();
        updateStatsUI();
        renderSidebar();
        lessonStatusBadge.className = 'status-badge passed';
        lessonStatusBadge.textContent = 'مكتمل ✅';
        showToast(`🎉 أحسنت! أنجزت التحدي وحصلت على +${currentLesson.xp} XP`);
      }
    }
  } catch (err) {
    consoleOutput.className = 'console-output error';
    consoleOutput.textContent = `خطأ غير متوقع: ${err.message}`;
  } finally {
    runBtn.disabled = false;
    runBtn.textContent = 'شغّل المسرحية ▶️';
  }
}

async function initEngine() {
  updateUserUI();
  updateStatsUI();
  selectLesson(LESSONS[0].id);

  try {
    loadingStatus.textContent = 'جاري تحميل محرك Pyodide (Python 3 داخل المتصفح)...';
    pyodide = await loadPyodide();
    loadingStatus.textContent = 'جاري تجهيز المحلل الكوميدي (AST)...';
    await pyodide.runPythonAsync(AST_ANALYZER_PY);

    runBtn.disabled = false;
    loadingOverlay.classList.add('hidden');
  } catch (err) {
    loadingStatus.textContent = `تعذر تحميل المحرك، تأكد من اتصالك بالإنترنت ثم أعد تحميل الصفحة. (${err.message})`;
  }
}

runBtn.addEventListener('click', runCode);
clearBtn.addEventListener('click', () => {
  codeEditor.value = '';
  saveProgress();
  consoleOutput.className = 'console-output';
  consoleOutput.textContent = 'تم مسح المحرر.';
  comicStage.innerHTML = `
    <div class="stage-empty">
      <span class="empty-emoji">🧹</span>
      <p>المسرح نظيف وجاهز لكودك الجديد!</p>
    </div>`;
  stageCount.textContent = '0 مشاهد';
});

resetProgressBtn.addEventListener('click', () => {
  if (confirm('هل تريد فعلاً إعادة ضبط نقاط XP والدروس المكتملة لهذا الحساب؟')) {
    progress = defaultProgress();
    saveProgress();
    updateStatsUI();
    selectLesson(currentLesson.id);
  }
});

initEngine();
