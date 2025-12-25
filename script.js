// =========================================================
// ⚠️ URL SUDAH SAYA ISI SESUAI YANG KAMU KIRIM TADI
// =========================================================

// 1. URL SISTEM LOGIN (AUTH)
const AUTH_WEBHOOK_URL = 'https://infrasonic-combustive-dora.ngrok-free.dev/webhook/webapp-auth'; 

// 2. URL SISTEM CHAT (CHATBOT)
const CHAT_WEBHOOK_URL = 'https://infrasonic-combustive-dora.ngrok-free.dev/webhook/webapp-chat'; 

// =========================================================

let sessionUser = "";
let sessionId = ""; 
let isRegisterMode = false;

// --- BAGIAN 1: SISTEM LOGIN & REGISTER ---

function toggleMode() {
    isRegisterMode = !isRegisterMode;
    const title = document.getElementById('form-title');
    const subtitle = document.getElementById('form-subtitle');
    const nameInput = document.getElementById('name-input');
    const btn = document.getElementById('submit-btn');
    const toggleText = document.getElementById('toggle-text');

    if (isRegisterMode) {
        title.innerText = "Daftar Akun Baru";
        subtitle.innerText = "Isi data diri Anda";
        nameInput.style.display = "block";
        btn.innerText = "Daftar Sekarang";
        toggleText.innerText = "Sudah punya akun?";
    } else {
        title.innerText = "Login Masuk";
        subtitle.innerText = "Silakan login untuk melanjutkan";
        nameInput.style.display = "none";
        btn.innerText = "Login";
        toggleText.innerText = "Belum punya akun?";
    }
}

async function handleAuth() {
    const email = document.getElementById('email-input').value.trim();
    const password = document.getElementById('password-input').value.trim();
    const name = document.getElementById('name-input').value.trim();

    if (!email || !password) return alert("Email dan Password wajib diisi!");
    if (isRegisterMode && !name) return alert("Nama wajib diisi!");

    const btn = document.getElementById('submit-btn');
    const originalText = btn.innerText;
    btn.innerText = "Loading...";
    btn.disabled = true;

    try {
        console.log("Mengirim data ke Auth...", AUTH_WEBHOOK_URL);
        
        // PENTING: Header 'ngrok-skip-browser-warning' ditambahkan di sini!
        const response = await fetch(AUTH_WEBHOOK_URL, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true' 
            },
            body: JSON.stringify({
                action: isRegisterMode ? 'register' : 'login',
                email: email,
                password: password,
                nama: name
            })
        });

        const data = await response.json();
        console.log("Respon Auth:", data);

        if (data.status === 'success') {
            sessionUser = data.nama || name;
            sessionId = data.email || email; // Email jadi KTP Session
            
            // Sembunyikan Login, Munculkan Chat
            document.getElementById('login-screen').style.display = 'none';
            document.getElementById('main-app').style.display = 'flex';
            
            addMessage("bot", `Halo ${sessionUser}! ${data.message}`);
        } else {
            alert("Gagal: " + (data.message || "Email/Password salah"));
        }

    } catch (error) {
        console.error("Error Auth:", error);
        alert("Error: Gagal koneksi. Cek apakah n8n/Ngrok aktif?");
    } finally {
        btn.innerText = originalText;
        btn.disabled = false;
    }
}

// --- BAGIAN 2: SISTEM CHAT ---

function handleEnter(e) {
    if (e.key === 'Enter') sendMessage();
}

async function sendMessage() {
    const inputField = document.getElementById('user-input');
    const question = inputField.value.trim();
    if (!question) return;

    addMessage("user", question);
    inputField.value = '';
    inputField.disabled = true;

    const loadingId = addLoading();

    try {
        console.log("Mengirim pesan ke Chat...", CHAT_WEBHOOK_URL);

        // PENTING: Header 'ngrok-skip-browser-warning' juga ditambahkan di sini!
        const response = await fetch(CHAT_WEBHOOK_URL, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'ngrok-skip-browser-warning': 'true'
            },
            body: JSON.stringify({ 
                question: question,
                sessionId: sessionId 
            })
        });

        const data = await response.json();
        removeLoading(loadingId);
        
        const botReply = data.output || "Maaf, saya tidak mengerti.";
        addMessage("bot", botReply);

    } catch (error) {
        console.error("Error Chat:", error);
        removeLoading(loadingId);
        addMessage("bot", "Error koneksi chat. Pastikan server n8n aktif.");
    } finally {
        inputField.disabled = false;
        inputField.focus();
    }
}

// --- FUNGSI PEMBANTU (HELPER) ---

function addMessage(sender, text) {
    const chatContainer = document.getElementById('chat-container');
    const div = document.createElement('div');
    div.className = `message-row ${sender}`;
    const avatarLabel = sender === 'bot' ? 'AI' : sessionUser.charAt(0).toUpperCase();
    div.innerHTML = `<div class="message-content"><div class="avatar">${avatarLabel}</div><div class="text">${text.replace(/\n/g, '<br>')}</div></div>`;
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function addLoading() {
    const id = "loading-" + Date.now();
    const chatContainer = document.getElementById('chat-container');
    const div = document.createElement('div');
    div.className = "message-row bot";
    div.id = id;
    div.innerHTML = `<div class="message-content"><div class="avatar">AI</div><div class="text" style="font-style:italic;">Sedang mengetik...</div></div>`;
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return id;
}

function removeLoading(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}