// --- בחירת אלמנטים ---
const screens = {
    register: document.getElementById('register-screen'),
    login: document.getElementById('login-screen'),
    dashboard: document.getElementById('dashboard-screen')
};
const msgBox = document.getElementById('message-box');

// --- עזרי נתונים ---
const getUsers = () => JSON.parse(localStorage.getItem('study_users')) || [];
const saveUsers = (users) => localStorage.setItem('study_users', JSON.stringify(users));

// בדיקת סשן פעיל (גם ב-Local וגם ב-Session)
const getActiveUser = () => {
    const session = sessionStorage.getItem('active_user');
    const local = localStorage.getItem('active_user');
    return JSON.parse(session || local);
};

// --- ניווט בין מסכים ---
function showScreen(screenName) {
    // הסתרת כל המסכים
    Object.values(screens).forEach(s => s.classList.add('hidden'));
    // הצגת המסך המבוקש
    screens[screenName].classList.remove('hidden');
    msgBox.style.display = 'none';
}

function showMessage(text, type) {
    msgBox.textContent = text;
    msgBox.className = type; // error or success
    msgBox.style.display = 'block';
    if(type === 'success') setTimeout(() => msgBox.style.display = 'none', 3000);
}

// --- הרשמה ---
document.getElementById('register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const goal = document.getElementById('reg-goal').value;

    if (password.length < 6) return showMessage("סיסמה חייבת להיות 6 תווים לפחות", "error");

    const users = getUsers();
    if (users.some(u => u.email === email || u.username === username)) {
        return showMessage("משתמש או אימייל כבר קיימים", "error");
    }

    users.push({ id: Date.now(), username, email, password, goal });
    saveUsers(users);

    showMessage("נרשמת בהצלחה!", "success");
    setTimeout(() => showScreen('login'), 1000);
});

// --- התחברות ---
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('login-id').value.trim();
    const pass = document.getElementById('login-pass').value;
    const rememberMe = document.getElementById('remember-me').checked;

    const user = getUsers().find(u => (u.email === id || u.username === id) && u.password === pass);

    if (user) {
        const { password, ...safeUser } = user;
        const userStr = JSON.stringify(safeUser);

        if (rememberMe) {
            localStorage.setItem('active_user', userStr);
        } else {
            sessionStorage.setItem('active_user', userStr);
        }

        initDashboard();
        showMessage("התחברת בהצלחה!", "success");
    } else {
        showMessage("פרטים לא נכונים", "error");
    }
});

// --- דאשבורד ---
function initDashboard() {
    const user = getActiveUser();
    if (!user) return showScreen('login');

    document.getElementById('welcome-msg').textContent = `היי, ${user.username} 👋`;
    document.getElementById('user-goal-display').textContent = user.goal;
    showScreen('dashboard');
}

function generatePlan() {
    const user = getActiveUser();
    const hours = document.getElementById('study-hours').value;
    const content = document.getElementById('plan-content');
    
    const plans = {
        "JavaScript": ["יסודות התחביר", "מניפולציית DOM", "עבודה עם מערכים", "Async & Fetch", "פרויקט סיום"],
        "React": ["Components", "useState", "useEffect", "Props", "Context API"],
        "Algorithms": ["Complexity (Big O)", "Sorting", "Searching", "Trees", "Recursion"]
    };

    const tasks = plans[user.goal] || ["משימה 1", "משימה 2", "משימה 3", "משימה 4", "משימה 5"];
    
    content.innerHTML = "";
    tasks.forEach((t, i) => {
        const div = document.createElement('div');
        div.className = 'plan-item';
        div.innerHTML = `<strong>יום ${i+1}:</strong> ${t} (${hours} שעות)`;
        content.appendChild(div);
    });

    document.getElementById('plan-result').classList.remove('hidden');
}

function logout() {
    localStorage.removeItem('active_user');
    sessionStorage.removeItem('active_user');
    showScreen('login');
}

// בדיקה בטעינה הראשונית
window.onload = () => {
    if (getActiveUser()) initDashboard();
};