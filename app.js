const STORAGE_KEY = 'medicineTracker';

let medicines = [];
let records = {};
let currentViewDate = new Date();
let selectedDate = null;
let editingMedicineId = null;

const typeIcons = {
    pill: '💊',
    capsule: '💉',
    liquid: '🧴'
};

function init() {
    loadData();
    initTimeSelectors();
    renderToday();
    renderMedicines();
    updateCalendar();
    updateStats();
    setupEventListeners();
    updateCurrentDate();
}

function loadData() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
        const parsed = JSON.parse(data);
        medicines = parsed.medicines || [];
        records = parsed.records || {};
    }
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
        medicines,
        records
    }));
}

function updateCurrentDate() {
    const now = new Date();
    const options = { month: 'long', day: 'numeric', weekday: 'long' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('zh-CN', options);
}

function initTimeSelectors() {
    const hourSelect = document.querySelector('.hour-select');
    const minuteSelect = document.querySelector('.minute-select');

    for (let h = 0; h < 24; h++) {
        const opt = document.createElement('option');
        opt.value = h;
        opt.textContent = h.toString().padStart(2, '0');
        hourSelect.appendChild(opt.cloneNode(true));
    }

    for (let m = 0; m < 60; m += 5) {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m.toString().padStart(2, '0');
        minuteSelect.appendChild(opt.cloneNode(true));
    }
}

function setupEventListeners() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    document.getElementById('addMedicineBtn').addEventListener('click', () => openModal());
    document.getElementById('closeModal').addEventListener('click', () => closeModal());
    document.getElementById('cancelBtn').addEventListener('click', () => closeModal());
    document.getElementById('saveBtn').addEventListener('click', () => saveMedicine());

    document.getElementById('addTimeBtn').addEventListener('click', () => addTimeInput());

    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.addEventListener('click', () => selectType(btn));
    });

    document.getElementById('prevMonth').addEventListener('click', () => changeMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => changeMonth(1));

    document.querySelector('.modal').addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) closeModal();
    });
}

function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabName}-tab`);
    });

    if (tabName === 'history') {
        updateCalendar();
        if (selectedDate) {
            renderHistory(selectedDate);
        }
    } else if (tabName === 'stats') {
        updateStats();
    }
}

function getTodayKey() {
    const now = new Date();
    return `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}-${now.getDate().toString().padStart(2,'0')}`;
}

function getDateKey(date) {
    return `${date.getFullYear()}-${(date.getMonth()+1).toString().padStart(2,'0')}-${date.getDate().toString().padStart(2,'0')}`;
}

function renderToday() {
    const todayKey = getTodayKey();
    const todayRecords = records[todayKey] || {};
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let takenCount = 0;
    let totalCount = 0;

    const list = document.getElementById('todayList');
    list.innerHTML = '';

    medicines.forEach(med => {
        med.times.forEach((time, idx) => {
            totalCount++;
            const recordKey = `${med.id}_${idx}`;
            const taken = todayRecords[recordKey];

            if (taken) takenCount++;

            const [hours, minutes] = time.split(':').map(Number);
            const timeMinutes = hours * 60 + minutes;
            const isOverdue = !taken && timeMinutes < currentMinutes;
            const canTake = !taken && !isOverdue;

            const card = document.createElement('div');
            card.className = `medicine-card ${taken ? 'taken' : ''} ${isOverdue ? 'overdue' : ''}`;
            card.innerHTML = `
                <div class="medicine-icon">${typeIcons[med.type]}</div>
                <div class="medicine-info">
                    <div class="medicine-name">${med.name}</div>
                    <div class="medicine-time">${time}</div>
                    ${med.note ? `<div class="medicine-note">${med.note}</div>` : ''}
                </div>
                <div class="medicine-action">
                    ${taken ? `
                        <div>
                            <div class="taken-btn taken">✓</div>
                            <div class="taken-time">${taken.time}</div>
                        </div>
                    ` : `
                        <button class="taken-btn ${canTake ? 'can-take' : ''}"
                                data-id="${med.id}" data-index="${idx}"
                                ${isOverdue ? 'disabled' : ''}>
                            ${isOverdue ? '✕' : '✓'}
                        </button>
                    `}
                </div>
            `;

            if (!taken) {
                const btn = card.querySelector('.taken-btn');
                if (!isOverdue) {
                    btn.addEventListener('click', () => takeMedicine(med.id, idx));
                }
            }

            list.appendChild(card);
        });
    });

    if (medicines.length === 0) {
        list.innerHTML = '<div style="text-align:center;padding:40px;color:#888;">暂无药品，请添加药品</div>';
    }

    document.getElementById('todayTaken').textContent = takenCount;
    document.getElementById('todayTotal').textContent = totalCount;
    document.getElementById('todayPercent').textContent = totalCount > 0
        ? Math.round(takenCount / totalCount * 100) + '%'
        : '0%';
}

function takeMedicine(medicineId, timeIndex) {
    const todayKey = getTodayKey();
    if (!records[todayKey]) records[todayKey] = {};

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;

    records[todayKey][`${medicineId}_${timeIndex}`] = {
        time: timeStr,
        takenAt: now.getTime()
    };

    saveData();
    renderToday();
    showToast('已记录服药 ✓');
}

function renderMedicines() {
    const list = document.getElementById('medicineList');
    list.innerHTML = '';

    if (medicines.length === 0) {
        list.innerHTML = '<div style="text-align:center;padding:40px;color:#888;">暂无药品，点击上方添加</div>';
        return;
    }

    medicines.forEach(med => {
        const card = document.createElement('div');
        card.className = 'medicine-card';
        card.innerHTML = `
            <div class="medicine-icon">${typeIcons[med.type]}</div>
            <div class="medicine-info">
                <div class="medicine-name">${med.name}</div>
                <div class="medicine-time">${med.times.join(', ')}</div>
                ${med.note ? `<div class="medicine-note">${med.note}</div>` : ''}
            </div>
            <div class="actions">
                <button class="edit-btn" data-id="${med.id}">编辑</button>
                <button class="delete-btn" data-id="${med.id}">删除</button>
            </div>
        `;

        card.querySelector('.edit-btn').addEventListener('click', () => editMedicine(med.id));
        card.querySelector('.delete-btn').addEventListener('click', () => deleteMedicine(med.id));

        list.appendChild(card);
    });
}

function openModal(medicine = null) {
    editingMedicineId = medicine ? medicine.id : null;
    document.getElementById('modalTitle').textContent = medicine ? '编辑药品' : '添加药品';

    document.getElementById('medicineName').value = medicine ? medicine.name : '';
    document.getElementById('medicineNote').value = medicine ? medicine.note : '';

    document.querySelectorAll('.type-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.type === (medicine ? medicine.type : 'pill'));
    });

    const timeList = document.getElementById('timeList');
    timeList.innerHTML = '';

    if (medicine && medicine.times.length > 0) {
        medicine.times.forEach(time => {
            addTimeInput(time);
        });
    } else {
        addTimeInput('08:00');
    }

    document.getElementById('addModal').classList.add('active');
}

function closeModal() {
    document.getElementById('addModal').classList.remove('active');
    editingMedicineId = null;
}

function addTimeInput(defaultTime = '08:00') {
    const timeList = document.getElementById('timeList');
    const [hours, minutes] = defaultTime.split(':');

    const timeItem = document.createElement('div');
    timeItem.className = 'time-item';
    timeItem.innerHTML = `
        <select class="hour-select"></select>
        <span>:</span>
        <select class="minute-select"></select>
        <button class="remove-time">×</button>
    `;

    const hourSelect = timeItem.querySelector('.hour-select');
    const minuteSelect = timeItem.querySelector('.minute-select');

    for (let h = 0; h < 24; h++) {
        const opt = document.createElement('option');
        opt.value = h;
        opt.textContent = h.toString().padStart(2, '0');
        hourSelect.appendChild(opt.cloneNode(true));
    }

    for (let m = 0; m < 60; m += 5) {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m.toString().padStart(2, '0');
        minuteSelect.appendChild(opt.cloneNode(true));
    }

    hourSelect.value = parseInt(hours);
    minuteSelect.value = parseInt(minutes);

    timeItem.querySelector('.remove-time').addEventListener('click', () => {
        if (timeList.children.length > 1) {
            timeItem.remove();
        }
    });

    timeList.appendChild(timeItem);
}

function selectType(btn) {
    document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
}

function saveMedicine() {
    const name = document.getElementById('medicineName').value.trim();
    const note = document.getElementById('medicineNote').value.trim();
    const type = document.querySelector('.type-btn.selected').dataset.type;

    const timeItems = document.querySelectorAll('.time-item');
    const times = [];
    timeItems.forEach(item => {
        const hour = item.querySelector('.hour-select').value;
        const minute = item.querySelector('.minute-select').value;
        times.push(`${hour.padStart(2,'0')}:${minute.padStart(2,'0')}`);
    });

    if (!name) {
        showToast('请输入药品名称');
        return;
    }

    if (times.length === 0) {
        showToast('请至少添加一个服用时间');
        return;
    }

    if (editingMedicineId) {
        const index = medicines.findIndex(m => m.id === editingMedicineId);
        if (index !== -1) {
            medicines[index] = {
                ...medicines[index],
                name,
                type,
                times,
                note
            };
        }
    } else {
        medicines.push({
            id: Date.now().toString(),
            name,
            type,
            times,
            note
        });
    }

    saveData();
    renderMedicines();
    renderToday();
    closeModal();
    showToast(editingMedicineId ? '药品已更新' : '药品已添加');
}

function editMedicine(id) {
    const med = medicines.find(m => m.id === id);
    if (med) openModal(med);
}

function deleteMedicine(id) {
    if (confirm('确定要删除这个药品吗？')) {
        medicines = medicines.filter(m => m.id !== id);
        saveData();
        renderMedicines();
        renderToday();
        showToast('药品已删除');
    }
}

function updateCalendar() {
    const year = currentViewDate.getFullYear();
    const month = currentViewDate.getMonth();

    document.getElementById('calTitle').textContent = `${year}年${month + 1}月`;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    const todayKey = getDateKey(today);

    document.getElementById('calendar').innerHTML = `
        <div class="calendar-week">
            <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
        </div>
        <div class="calendar-days" id="calendarDays"></div>
    `;

    const daysContainer = document.getElementById('calendarDays');

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'calendar-day empty';
        daysContainer.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
        const day = document.createElement('div');
        day.className = 'calendar-day';

        const date = new Date(year, month, d);
        const dateKey = getDateKey(date);

        if (dateKey === todayKey) day.classList.add('today');
        if (selectedDate && dateKey === getDateKey(selectedDate)) day.classList.add('selected');
        if (records[dateKey]) day.classList.add('has-record');

        day.textContent = d;
        day.addEventListener('click', () => selectDate(date));
        daysContainer.appendChild(day);
    }
}

function changeMonth(delta) {
    currentViewDate.setMonth(currentViewDate.getMonth() + delta);
    updateCalendar();
}

function selectDate(date) {
    selectedDate = date;
    updateCalendar();
    renderHistory(date);
}

function renderHistory(date) {
    const dateKey = getDateKey(date);
    const dayRecords = records[dateKey] || {};

    document.getElementById('historyTitle').textContent =
        `${date.getMonth() + 1}月${date.getDate()}日 服药记录`;

    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';

    let hasRecords = false;
    medicines.forEach(med => {
        med.times.forEach((time, idx) => {
            const recordKey = `${med.id}_${idx}`;
            const taken = dayRecords[recordKey];
            hasRecords = true;

            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <span class="status-icon">${taken ? '✅' : '❌'}</span>
                <div class="info">
                    <div class="medicine-name">${med.name}</div>
                    <div class="time">计划: ${time} ${taken ? '| 实服: ' + taken.time : '| 未服用'}</div>
                </div>
            `;
            historyList.appendChild(item);
        });
    });

    if (!hasRecords) {
        historyList.innerHTML = '<div style="text-align:center;padding:40px;color:#888;">当日无服药记录</div>';
    }
}

function updateStats() {
    document.getElementById('streakDays').textContent = calculateStreak();
    document.getElementById('weekRate').textContent = calculateWeekRate();
    renderWeekChart();
}

function calculateStreak() {
    let streak = 0;
    const today = new Date();

    for (let i = 0; i < 365; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateKey = getDateKey(date);

        const dayRecords = records[dateKey] || {};
        const recordCount = Object.keys(dayRecords).length;
        const expectedCount = medicines.length > 0 ? countExpectedTimes(date) : 0;

        if (expectedCount > 0 && recordCount >= expectedCount * 0.5) {
            streak++;
        } else if (i > 0) {
            break;
        }
    }

    return streak;
}

function countExpectedTimes(date) {
    return medicines.reduce((sum, med) => sum + med.times.length, 0);
}

function calculateWeekRate() {
    const today = new Date();
    let total = 0;
    let taken = 0;

    for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateKey = getDateKey(date);

        const expected = medicines.reduce((sum, med) => sum + med.times.length, 0);
        const records_count = Object.keys(records[dateKey] || {}).length;

        total += expected;
        taken += records_count;
    }

    return total > 0 ? Math.round(taken / total * 100) + '%' : '0%';
}

function renderWeekChart() {
    const today = new Date();
    const chart = document.getElementById('weekChart');
    chart.innerHTML = '';

    const dayNames = ['日', '一', '二', '三', '四', '五', '六'];

    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateKey = getDateKey(date);

        const expected = medicines.reduce((sum, med) => sum + med.times.length, 0);
        const taken = Object.keys(records[dateKey] || {}).length;
        const rate = expected > 0 ? (taken / expected) * 100 : 0;

        const item = document.createElement('div');
        item.className = 'week-item';
        item.innerHTML = `
            <div class="day">${date.getMonth()+1}/${date.getDate()} ${dayNames[date.getDay()]}</div>
            <div class="bar"><div class="fill" style="height:${rate}%"></div></div>
            <div class="percent">${rate > 0 ? Math.round(rate) + '%' : '-'}</div>
        `;
        chart.appendChild(item);
    }
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

document.addEventListener('DOMContentLoaded', init);
