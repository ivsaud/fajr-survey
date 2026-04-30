// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    createParticles();
    loadLogo();
    updateProgress(0);
});

function createParticles() {
    const container = document.getElementById('particles');
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.left = Math.random() * 100 + '%';
        p.style.animationDelay = Math.random() * 15 + 's';
        p.style.animationDuration = (10 + Math.random() * 10) + 's';
        container.appendChild(p);
    }
}

function loadLogo() {
    const logoTextEl = document.getElementById('logoText');
    const logoContainer = document.querySelector('.logo-ring');
    if (logoImage) {
        logoTextEl.style.display = 'none';
        let img = logoContainer.querySelector('img');
        if (!img) {
            img = document.createElement('img');
            img.style.width = '80px';
            img.style.height = '80px';
            img.style.borderRadius = '50%';
            img.style.objectFit = 'cover';
            logoContainer.appendChild(img);
        }
        img.src = logoImage;
        img.style.display = 'block';
    } else {
        logoTextEl.textContent = logoText;
        logoTextEl.style.display = 'block';
        const img = logoContainer.querySelector('img');
        if (img) img.style.display = 'none';
    }
}

// ==================== NAVIGATION ====================
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('section-' + sectionId).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goToWelcome() { showSection('welcome'); updateProgress(0); }
function goToForm() { showSection('form'); updateProgress(25); }
function goToQuestions() { showSection('questions'); updateProgress(50); renderQuestions(); }
function goToAdmin() { showSection('admin'); renderResponses(); updateProgress(0); }
function goToConfig() { showSection('config'); renderConfig(); updateProgress(0); }
function updateProgress(percent) { document.getElementById('progressBar').style.width = percent + '%'; }

// ==================== FORM HANDLING ====================
function submitForm(e) {
    e.preventDefault();
    currentUser = {
        name: document.getElementById('userName').value.trim(),
        class: document.getElementById('userClass').value.trim(),
        phone: document.getElementById('userPhone').value.trim(),
        date: new Date().toLocaleString('ar-SA'),
        timestamp: Date.now()
    };
    goToQuestions();
}

// ==================== QUESTIONS ====================
function renderQuestions() {
    const container = document.getElementById('questionsContainer');
    container.innerHTML = '';
    currentAnswers = {};
    questions.forEach((q, index) => {
        const card = document.createElement('div');
        card.className = 'question-card';
        card.style.animationDelay = (index * 0.1) + 's';
        let optionsHtml = '';
        if (q.type === 'choice' && q.options.length > 0) {
            optionsHtml = '<div class="options-grid">' + q.options.map((opt) => {
                const safeOpt = opt.replace(/'/g, "\'").replace(/"/g, '&quot;');
                return '<div class="option-item" onclick="selectOption(' + q.id + ', '' + safeOpt + '', this)"><div class="option-radio"></div><span>' + opt + '</span></div>';
            }).join('') + '</div>';
        } else {
            optionsHtml = '<textarea class="form-input" style="min-height:100px;resize:vertical" placeholder="اكتب إجابتك هنا..." onchange="saveTextAnswer(' + q.id + ', this.value)"></textarea>';
        }
        card.innerHTML = '<div class="question-number">' + (index + 1) + '</div><div class="question-text">' + q.text + '</div>' + optionsHtml;
        container.appendChild(card);
        setTimeout(() => card.classList.add('visible'), 100);
    });
}

function selectOption(questionId, value, element) {
    const parent = element.parentElement;
    parent.querySelectorAll('.option-item').forEach(el => el.classList.remove('selected'));
    element.classList.add('selected');
    currentAnswers[questionId] = value;
    element.style.transform = 'scale(1.02)';
    setTimeout(() => element.style.transform = '', 200);
}

function saveTextAnswer(questionId, value) { currentAnswers[questionId] = value.trim(); }

function submitAnswers() {
    const unanswered = questions.filter(q => !currentAnswers[q.id] || currentAnswers[q.id].trim() === '');
    if (unanswered.length > 0) {
        alert('الرجاء الإجابة على جميع الأسئلة قبل الإرسال');
        const firstUnanswered = document.querySelectorAll('.question-card')[questions.indexOf(unanswered[0])];
        firstUnanswered.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstUnanswered.style.borderColor = 'rgba(220,53,69,0.5)';
        setTimeout(() => firstUnanswered.style.borderColor = '', 2000);
        return;
    }
    const response = { user: currentUser, answers: { ...currentAnswers }, questions: questions.map(q => ({ id: q.id, text: q.text })) };
    const responses = JSON.parse(localStorage.getItem('fajr_responses') || '[]');
    responses.push(response);
    localStorage.setItem('fajr_responses', JSON.stringify(responses));
    showSuccess(response);
}

function showSuccess(response) {
    showSection('success');
    updateProgress(100);
    const summary = document.getElementById('summaryContent');
    summary.innerHTML = '<p><strong style="color:var(--accent)">الاسم:</strong> ' + response.user.name + '</p>' +
        '<p><strong style="color:var(--accent)">الشعبة:</strong> ' + response.user.class + '</p>' +
        '<p><strong style="color:var(--accent)">الجوال:</strong> ' + response.user.phone + '</p>' +
        '<p><strong style="color:var(--accent)">التاريخ:</strong> ' + response.user.date + '</p>' +
        '<hr style="border-color:var(--glass-border);margin:15px 0">' +
        '<p style="color:var(--text-muted)">عدد الأسئلة المجابة: ' + Object.keys(response.answers).length + '</p>';
}

// ==================== IMAGE GENERATION ====================
function downloadResponse() {
    const canvas = document.getElementById('responseCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 800;
    canvas.height = 1000 + (questions.length * 80);
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#1a1a2e'); gradient.addColorStop(0.5, '#16213e'); gradient.addColorStop(1, '#0f0f1a');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(201,162,39,0.3)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(100, 100, 80, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(canvas.width - 100, canvas.height - 100, 60, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#c9a227'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center';
    ctx.fillText(logoText, canvas.width / 2, 120);
    ctx.fillStyle = '#e8d5a3'; ctx.font = '24px Arial';
    ctx.fillText('شهادة إكمال التقييم', canvas.width / 2, 170);
    ctx.strokeStyle = 'rgba(201,162,39,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(200, 200); ctx.lineTo(canvas.width - 200, 200); ctx.stroke();
    let y = 260;
    ctx.textAlign = 'right'; ctx.fillStyle = '#f5f5f5'; ctx.font = 'bold 28px Arial';
    ctx.fillText('الاسم: ' + currentUser.name, canvas.width - 80, y); y += 50;
    ctx.fillText('الشعبة: ' + currentUser.class, canvas.width - 80, y); y += 50;
    ctx.fillText('رقم الجوال: ' + currentUser.phone, canvas.width - 80, y); y += 50;
    ctx.fillText('التاريخ: ' + currentUser.date, canvas.width - 80, y); y += 60;
    ctx.strokeStyle = 'rgba(201,162,39,0.3)'; ctx.beginPath(); ctx.moveTo(100, y); ctx.lineTo(canvas.width - 100, y); ctx.stroke(); y += 50;
    ctx.fillStyle = '#c9a227'; ctx.font = 'bold 26px Arial';
    ctx.fillText('الإجابات:', canvas.width - 80, y); y += 50;
    questions.forEach((q, i) => {
        const answer = currentAnswers[q.id] || 'لم يتم الإجابة';
        ctx.fillStyle = '#e8d5a3'; ctx.font = 'bold 20px Arial';
        ctx.fillText((i + 1) + '. ' + q.text, canvas.width - 80, y); y += 35;
        ctx.fillStyle = '#a0a0a0'; ctx.font = '18px Arial';
        const maxWidth = canvas.width - 160;
        const words = answer.split(' ');
        let line = '';
        words.forEach(word => {
            const testLine = line + word + ' ';
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && line !== '') {
                ctx.fillText(line, canvas.width - 80, y); line = word + ' '; y += 30;
            } else { line = testLine; }
        });
        ctx.fillText(line, canvas.width - 80, y); y += 50;
    });
    y += 30;
    ctx.fillStyle = 'rgba(201,162,39,0.5)'; ctx.font = '16px Arial'; ctx.textAlign = 'center';
    ctx.fillText('صنع من فجر', canvas.width / 2, y);
    const link = document.createElement('a');
    link.download = 'إجابات_' + currentUser.name + '_' + Date.now() + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}

// ==================== ADMIN PANEL ====================
function showAdminLogin() { document.getElementById('adminModal').classList.add('active'); document.getElementById('adminPassword').value = ''; document.getElementById('adminPassword').focus(); }
function closeAdminModal() { document.getElementById('adminModal').classList.remove('active'); }
function checkAdminPassword() {
    if (document.getElementById('adminPassword').value === ADMIN_PASSWORD) { closeAdminModal(); goToAdmin(); }
    else { alert('كلمة المرور غير صحيحة'); }
}

function renderResponses() {
    const responses = JSON.parse(localStorage.getItem('fajr_responses') || '[]');
    const container = document.getElementById('responsesList');
    if (responses.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-icon">📋</div><p>لا توجد إجابات مسجلة بعد</p></div>';
        return;
    }
    container.innerHTML = responses.map((resp, index) => {
        const realIndex = responses.length - 1 - index;
        return '<div class="response-card" onclick="toggleResponse(' + realIndex + ')">' +
            '<div class="response-header"><div class="response-name">' + resp.user.name + '</div><div class="response-meta">' +
            '<span class="response-badge">' + resp.user.class + '</span><span class="response-badge">' + resp.user.phone + '</span><span class="response-badge">' + resp.user.date + '</span></div></div>' +
            '<div class="response-answers" id="response-' + realIndex + '">' +
            resp.questions.map(q => '<div class="answer-item"><div class="answer-question">' + q.text + '</div><div class="answer-value">' + (resp.answers[q.id] || 'لم يتم الإجابة') + '</div></div>').join('') +
            '<div style="margin-top:15px;text-align:center"><button type="button" class="btn btn-secondary btn-small" onclick="event.stopPropagation();downloadResponseImage(' + realIndex + ')">📥 تحميل كصورة</button>' +
            '<button type="button" class="btn btn-danger btn-small" onclick="event.stopPropagation();deleteResponse(' + realIndex + ')">🗑️ حذف</button></div></div></div>';
    }).join('');
}

function toggleResponse(index) { document.getElementById('response-' + index).classList.toggle('show'); }

function deleteResponse(index) {
    if (!confirm('هل أنت متأكد من حذف هذه الإجابة؟')) return;
    const responses = JSON.parse(localStorage.getItem('fajr_responses') || '[]');
    responses.splice(index, 1);
    localStorage.setItem('fajr_responses', JSON.stringify(responses));
    renderResponses();
}

function clearAllData() {
    if (!confirm('هل أنت متأكد من حذف جميع الإجابات؟ لا يمكن التراجع!')) return;
    localStorage.removeItem('fajr_responses');
    renderResponses();
}

function exportData() {
    const responses = JSON.parse(localStorage.getItem('fajr_responses') || '[]');
    if (responses.length === 0) { alert('لا توجد بيانات للتصدير'); return; }
    const blob = new Blob([JSON.stringify(responses, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'fajr_responses_' + Date.now() + '.json';
    link.click(); URL.revokeObjectURL(url);
}

function downloadResponseImage(index) {
    const responses = JSON.parse(localStorage.getItem('fajr_responses') || '[]');
    const resp = responses[index];
    const canvas = document.getElementById('responseCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 800; canvas.height = 300 + (resp.questions.length * 100);
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#1a1a2e'); gradient.addColorStop(1, '#16213e');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#c9a227'; ctx.font = 'bold 36px Arial'; ctx.textAlign = 'center';
    ctx.fillText(logoText, canvas.width / 2, 60);
    ctx.fillStyle = '#e8d5a3'; ctx.font = '20px Arial';
    ctx.fillText('إجابات المشارك', canvas.width / 2, 100);
    ctx.textAlign = 'right'; ctx.fillStyle = '#f5f5f5'; ctx.font = 'bold 22px Arial';
    let y = 160;
    ctx.fillText('الاسم: ' + resp.user.name, canvas.width - 50, y); y += 40;
    ctx.fillText('الشعبة: ' + resp.user.class, canvas.width - 50, y); y += 40;
    ctx.fillText('الجوال: ' + resp.user.phone, canvas.width - 50, y); y += 60;
    resp.questions.forEach((q, i) => {
        ctx.fillStyle = '#c9a227'; ctx.font = 'bold 18px Arial';
        ctx.fillText((i + 1) + '. ' + q.text, canvas.width - 50, y); y += 30;
        ctx.fillStyle = '#a0a0a0'; ctx.font = '16px Arial';
        const answer = resp.answers[q.id] || 'لم يتم الإجابة';
        const maxWidth = canvas.width - 100;
        const words = answer.split(' ');
        let line = '';
        words.forEach(word => {
            const testLine = line + word + ' ';
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && line !== '') {
                ctx.fillText(line, canvas.width - 50, y); line = word + ' '; y += 25;
            } else { line = testLine; }
        });
        ctx.fillText(line, canvas.width - 50, y); y += 40;
    });
    ctx.fillStyle = 'rgba(201,162,39,0.5)'; ctx.font = '14px Arial'; ctx.textAlign = 'center';
    ctx.fillText('صنع من فجر', canvas.width / 2, y + 20);
    const link = document.createElement('a');
    link.download = 'إجابة_' + resp.user.name + '_' + Date.now() + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}

// ==================== CONFIG ====================
function renderConfig() {
    const container = document.getElementById('questionsConfig');
    container.innerHTML = '';
    questions.forEach((q, index) => {
        const div = document.createElement('div');
        div.className = 'question-config';
        div.id = 'config-q-' + index;
        let optionsHtml = '';
        if (q.type === 'choice') {
            optionsHtml = '<div class="options-config" id="options-' + index + '"><p style="color:var(--text-muted);font-size:0.85rem;margin-bottom:10px">الخيارات:</p>' +
                q.options.map((opt, i) => '<div class="option-config-input"><input type="text" value="' + opt + '" id="opt-' + index + '-' + i + '"><button type="button" class="btn btn-danger btn-small" onclick="removeOption(' + index + ',' + i + ')">✕</button></div>').join('') +
                '<button type="button" class="btn btn-secondary btn-small" onclick="addOption(' + index + ')" style="margin-top:8px">+ إضافة خيار</button></div>';
        }
        div.innerHTML = '<div class="config-row"><input type="text" class="config-input" value="' + q.text + '" placeholder="نص السؤال" id="q-text-' + index + '"><select class="config-select" id="q-type-' + index + '" onchange="toggleOptions(' + index + ')"><option value="choice" ' + (q.type === 'choice' ? 'selected' : '') + '>خيارات</option><option value="text" ' + (q.type === 'text' ? 'selected' : '') + '>كتابي</option></select><button type="button" class="btn btn-danger btn-small" onclick="removeQuestion(' + index + ')">🗑️</button></div>' + optionsHtml;
        container.appendChild(div);
    });
    const addBtn = document.createElement('div');
    addBtn.style.textAlign = 'center';
    addBtn.innerHTML = '<button type="button" class="btn btn-primary" onclick="addQuestion()" style="margin-top:10px">+ إضافة سؤال جديد</button>';
    container.appendChild(addBtn);
}

function toggleOptions(index) {
    const type = document.getElementById('q-type-' + index).value;
    const configDiv = document.getElementById('config-q-' + index);
    let optionsDiv = configDiv.querySelector('.options-config');
    if (type === 'choice') {
        if (!optionsDiv) {
            optionsDiv = document.createElement('div');
            optionsDiv.className = 'options-config';
            optionsDiv.id = 'options-' + index;
            optionsDiv.innerHTML = '<p style="color:var(--text-muted);font-size:0.85rem;margin-bottom:10px">الخيارات:</p><button type="button" class="btn btn-secondary btn-small" onclick="addOption(' + index + ')" style="margin-top:8px">+ إضافة خيار</button>';
            configDiv.appendChild(optionsDiv);
        }
    } else {
        if (optionsDiv) optionsDiv.remove();
    }
}

function addOption(qIndex) {
    const optionsDiv = document.getElementById('options-' + qIndex);
    const optionCount = optionsDiv.querySelectorAll('.option-config-input').length;
    const div = document.createElement('div');
    div.className = 'option-config-input';
    div.innerHTML = '<input type="text" placeholder="خيار جديد" id="opt-' + qIndex + '-' + optionCount + '"><button type="button" class="btn btn-danger btn-small" onclick="this.parentElement.remove()">✕</button>';
    const addBtn = optionsDiv.querySelector('button:last-child');
    optionsDiv.insertBefore(div, addBtn);
}

function removeOption(qIndex, optIndex) {
    const optionsDiv = document.getElementById('options-' + qIndex);
    const inputs = optionsDiv.querySelectorAll('.option-config-input');
    if (inputs[optIndex]) inputs[optIndex].remove();
}

function removeQuestion(index) {
    if (!confirm('هل أنت متأكد من حذف هذا السؤال؟')) return;
    questions.splice(index, 1);
    renderConfig();
}

function addQuestion() {
    const newId = questions.length > 0 ? Math.max(...questions.map(q => q.id)) + 1 : 1;
    questions.push({ id: newId, text: 'سؤال جديد', type: 'choice', options: ['خيار 1', 'خيار 2'] });
    renderConfig();
}

function saveConfig() {
    const newQuestions = [];
    questions.forEach((q, index) => {
        const text = document.getElementById('q-text-' + index).value.trim();
        const type = document.getElementById('q-type-' + index).value;
        let options = [];
        if (type === 'choice') {
            const optionsDiv = document.getElementById('options-' + index);
            if (optionsDiv) {
                optionsDiv.querySelectorAll('.option-config-input input').forEach(input => {
                    if (input.value.trim()) options.push(input.value.trim());
                });
            }
        }
        newQuestions.push({ id: q.id, text: text || 'سؤال بدون نص', type: type, options: options });
    });
    questions = newQuestions;
    localStorage.setItem('fajr_questions', JSON.stringify(questions));
    alert('تم حفظ الإعدادات بنجاح!');
    goToAdmin();
}

// ==================== LOGO ====================
function openLogoModal() { document.getElementById('logoModal').classList.add('active'); document.getElementById('logoTextInput').value = logoText; }
function closeLogoModal() { document.getElementById('logoModal').classList.remove('active'); }

function handleLogoFile(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('logoPreview').src = e.target.result;
            document.getElementById('logoPreview').style.display = 'block';
        };
        reader.readAsDataURL(file);
    }
}

function saveLogo() {
    const text = document.getElementById('logoTextInput').value.trim();
    const preview = document.getElementById('logoPreview');
    if (preview.style.display !== 'none' && preview.src) {
        logoImage = preview.src;
        localStorage.setItem('fajr_logo_image', logoImage);
        localStorage.removeItem('fajr_logo_text');
        logoText = '';
    } else if (text) {
        logoText = text;
        localStorage.setItem('fajr_logo_text', logoText);
        localStorage.removeItem('fajr_logo_image');
        logoImage = null;
    }
    loadLogo();
    closeLogoModal();
}

// ==================== EVENT LISTENERS ====================
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeLogoModal();
        closeAdminModal();
    }
});

document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('active');
        }
    });
});
