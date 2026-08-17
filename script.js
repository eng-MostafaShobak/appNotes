// =============================================
// تطبيق الملاحظات - JavaScript
// =============================================

// عناصر DOM
const noteInput = document.getElementById('noteInput');
const addBtn = document.getElementById('addBtn');
const notesList = document.getElementById('notesList');

// =============================================
// 1. إدارة التخزين (localStorage)
// =============================================

// جلب الملاحظات من التخزين
function getNotes() {
    try {
        const notes = localStorage.getItem('notes');
        return notes ? JSON.parse(notes) : [];
    } catch {
        return [];
    }
}

// حفظ الملاحظات في التخزين
function saveNotes(notes) {
    localStorage.setItem('notes', JSON.stringify(notes));
}

// =============================================
// 2. عرض الملاحظات
// =============================================

function renderNotes() {
    const notes = getNotes();
    
    if (notes.length === 0) {
        notesList.innerHTML = `
            <div class="empty-state">
                <div class="icon">📭</div>
                <p>لا توجد ملاحظات بعد</p>
                <p style="font-size:0.85rem; margin-top:5px;">أضف ملاحظتك الأولى الآن!</p>
            </div>
        `;
        return;
    }

    // عرض الملاحظات (الأحدث أولاً)
    notesList.innerHTML = notes.map((note, index) => `
        <div class="note-card">
            <div>
                <div class="note-text">${escapeHtml(note.text)}</div>
                <div class="note-time">📅 ${formatTime(note.time)}</div>
            </div>
            <button class="delete-btn" data-index="${index}">🗑️ حذف</button>
        </div>
    `).join('');

    // إضافة مستمعات للأزرار
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const index = parseInt(this.dataset.index);
            deleteNote(index);
        });
    });
}

// =============================================
// 3. دوال مساعدة
// =============================================

// تنسيق الوقت
function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('ar-EG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// منع هجمات XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// عرض رسالة تنبيه
function showToast(message, type = 'success') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}

// =============================================
// 4. العمليات الرئيسية
// =============================================

// إضافة ملاحظة
function addNote() {
    const text = noteInput.value.trim();
    
    if (!text) {
        showToast('❌ الرجاء كتابة ملاحظة', 'error');
        return;
    }

    const notes = getNotes();
    notes.unshift({
        text: text,
        time: Date.now()
    });
    
    saveNotes(notes);
    noteInput.value = '';
    renderNotes();
    showToast('✅ تم إضافة الملاحظة بنجاح');
}

// حذف ملاحظة
function deleteNote(index) {
    if (!confirm('هل أنت متأكد من حذف هذه الملاحظة؟')) return;

    const notes = getNotes();
    notes.splice(index, 1);
    saveNotes(notes);
    renderNotes();
    showToast('🗑️ تم حذف الملاحظة');
}

// =============================================
// 5. الأحداث (Events)
// =============================================

// زر الإضافة
addBtn.addEventListener('click', addNote);

// Enter + Shift لإضافة ملاحظة
noteInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        addNote();
    }
});

// =============================================
// 6. تشغيل التطبيق
// =============================================

renderNotes();