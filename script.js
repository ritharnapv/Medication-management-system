/* =============================================
   MEDICATION MANAGEMENT SYSTEM — SCRIPT.JS
   UPGRADED: Resident Management + Caretaker View
   ============================================= */

'use strict';

// ── CONSTANTS ──────────────────────────────────────────────────────────────────
const STORAGE_KEYS = {
  MEDICINES        : 'medcare_medicines',
  HISTORY          : 'medcare_history',
  RESET_DATE       : 'medcare_reset_date',
  RESIDENTS        : 'medcare_residents',
  CARETAKERS       : 'medcare_caretakers',
  SMS_HISTORY      : 'medcare_sms_history',
  TRIGGERED_ALARMS : 'medcare_triggered_alarms',
  ALARM_MUTED      : 'medcare_alarm_muted',
};

// ── STATE ─────────────────────────────────────────────────────────────────────
let medicines       = [];
let history         = [];
let residents       = [];
let caretakers      = [];
let smsHistory      = [];
let triggeredAlarms = [];
let isAlarmMuted    = false;
let activeAlarmMed  = null;
let alarmAudioCtx   = null;
let alarmSoundTimer = null;
let statusSyncTimer = null;
let filterMode   = 'all';
let ctFilterMode = 'all';
let ctResidentFilter = 'all';
let confirmCallback  = null;
let clockInterval    = null;
let reminderInterval = null;
let searchQuery      = '';
let residentSearchQ  = '';
let activeTab        = 'dashboard';

// ── DOM REFS ──────────────────────────────────────────────────────────────────
const dom = {
  // form
  form         : document.getElementById('addMedForm'),
  medResident  : document.getElementById('medResident'),
  medName      : document.getElementById('medName'),
  medDosage    : document.getElementById('medDosage'),
  medTime      : document.getElementById('medTime'),
  medFreq      : document.getElementById('medFreq'),
  medCategory  : document.getElementById('medCategory'),
  medNotes     : document.getElementById('medNotes'),
  addMedBtn    : document.getElementById('addMedBtn'),

  // lists
  medList      : document.getElementById('medList'),
  medSearch    : document.getElementById('medSearch'),

  // stats
  statResidents: document.getElementById('statResidents'),
  statTotal    : document.getElementById('statTotal'),
  statUpcoming : document.getElementById('statUpcoming'),
  statDue      : document.getElementById('statDue'),
  statTaken    : document.getElementById('statTaken'),
  statMissed   : document.getElementById('statMissed'),

  // progress
  progressBar    : document.getElementById('progressBar'),
  progressText   : document.getElementById('progressText'),
  progressBarWrap: document.getElementById('progressBarWrap'),

  // reminders & alarm
  nextReminderBox: document.getElementById('nextReminderBox'),
  reminderList   : document.getElementById('reminderList'),
  refreshBtn     : document.getElementById('refreshReminders'),
  testAlarmBtn   : document.getElementById('testAlarmBtn'),
  toggleMuteBtn  : document.getElementById('toggleMuteBtn'),
  alarmModal     : document.getElementById('alarmModal'),
  alarmDemoBadge : document.getElementById('alarmDemoBadge'),
  alarmResidentName : document.getElementById('alarmResidentName'),
  alarmRoomNumber   : document.getElementById('alarmRoomNumber'),
  alarmMedName      : document.getElementById('alarmMedName'),
  alarmDosage       : document.getElementById('alarmDosage'),
  alarmScheduledTime: document.getElementById('alarmScheduledTime'),
  alarmTakeBtn      : document.getElementById('alarmTakeBtn'),
  alarmMuteBtn      : document.getElementById('alarmMuteBtn'),
  alarmStopBtn      : document.getElementById('alarmStopBtn'),

  // history
  historyBody    : document.getElementById('historyBody'),
  filterBtns     : document.querySelectorAll('.filter-btn[data-filter]'),
  clearHistoryBtn: document.getElementById('clearHistoryBtn'),

  // clock
  clockDisplay : document.getElementById('clockDisplay'),
  dateDisplay  : document.getElementById('dateDisplay'),

  // modal
  modalOverlay : document.getElementById('confirmModal'),
  modalTitle   : document.getElementById('modalTitle'),
  modalBody    : document.getElementById('modalBody'),
  modalConfirm : document.getElementById('modalConfirm'),
  modalCancel  : document.getElementById('modalCancel'),
  modalClose   : document.getElementById('modalClose'),

  // toast
  toastContainer: document.getElementById('toastContainer'),

  // tab navigation
  tabBtns      : document.querySelectorAll('.tab-btn'),
  tabPanels    : document.querySelectorAll('.tab-panel'),

  // resident form
  addResidentForm  : document.getElementById('addResidentForm'),
  residentIdInput  : document.getElementById('residentIdInput'),
  residentRoom     : document.getElementById('residentRoom'),
  residentName     : document.getElementById('residentName'),
  residentAge      : document.getElementById('residentAge'),
  residentGender   : document.getElementById('residentGender'),
  residentContact  : document.getElementById('residentContact'),
  residentList     : document.getElementById('residentList'),
  residentSearch   : document.getElementById('residentSearch'),

  // resident overview
  ovTotal    : document.getElementById('ovTotal'),
  ovMale     : document.getElementById('ovMale'),
  ovFemale   : document.getElementById('ovFemale'),
  ovWithMeds : document.getElementById('ovWithMeds'),

  // edit resident modal
  editResidentModal  : document.getElementById('editResidentModal'),
  editResidentForm   : document.getElementById('editResidentForm'),
  editResidentId     : document.getElementById('editResidentId'),
  editResidentIdDisp : document.getElementById('editResidentIdDisplay'),
  editResidentRoom   : document.getElementById('editResidentRoom'),
  editResidentName   : document.getElementById('editResidentName'),
  editResidentAge    : document.getElementById('editResidentAge'),
  editResidentGender : document.getElementById('editResidentGender'),
  editResidentContact: document.getElementById('editResidentContact'),
  editResidentClose  : document.getElementById('editResidentClose'),
  editResidentCancel : document.getElementById('editResidentCancel'),

  // caretaker view
  caretakerBody    : document.getElementById('caretakerBody'),
  ctResidentFilter : document.getElementById('ctResidentFilter'),
  ctFilterBtns     : document.querySelectorAll('.filter-btn[data-ctfilter]'),
  ctSumTotal       : document.getElementById('ctSumTotal'),
  ctSumUpcoming    : document.getElementById('ctSumUpcoming'),
  ctSumDue         : document.getElementById('ctSumDue'),
  ctSumTaken       : document.getElementById('ctSumTaken'),
  ctSumMissed      : document.getElementById('ctSumMissed'),

  // caretaker contact management & SMS demo
  addCaretakerForm          : document.getElementById('addCaretakerForm'),
  caretakerName             : document.getElementById('caretakerName'),
  caretakerPhone            : document.getElementById('caretakerPhone'),
  caretakerResidentsList    : document.getElementById('caretakerResidentsList'),
  caretakerContactList      : document.getElementById('caretakerContactList'),
  editCaretakerModal        : document.getElementById('editCaretakerModal'),
  editCaretakerForm         : document.getElementById('editCaretakerForm'),
  editCaretakerId           : document.getElementById('editCaretakerId'),
  editCaretakerName         : document.getElementById('editCaretakerName'),
  editCaretakerPhone        : document.getElementById('editCaretakerPhone'),
  editCaretakerResidentsList: document.getElementById('editCaretakerResidentsList'),
  editCaretakerClose        : document.getElementById('editCaretakerClose'),
  editCaretakerCancel       : document.getElementById('editCaretakerCancel'),
  smsMedSelect              : document.getElementById('smsMedSelect'),
  smsCaretakerSelect        : document.getElementById('smsCaretakerSelect'),
  sendTestSmsBtn            : document.getElementById('sendTestSmsBtn'),
  phoneRecipientLabel       : document.getElementById('phoneRecipientLabel'),
  smsPhoneScreen            : document.getElementById('smsPhoneScreen'),
  smsHistoryBody            : document.getElementById('smsHistoryBody'),
  clearSmsHistoryBtn        : document.getElementById('clearSmsHistoryBtn'),
};

// ═══════════════════════════════════════════════════════════════════════════════
//  UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function saveToStorage(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); }
  catch (e) { console.warn('localStorage save failed:', e); }
}

function loadFromStorage(key, fallback = []) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.warn('localStorage load failed:', e);
    return fallback;
  }
}

function formatTime(timeStr) {
  if (!timeStr) return '—';
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatDateTime(dateObj) {
  if (!(dateObj instanceof Date)) dateObj = new Date(dateObj);
  const date = dateObj.toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
  const time = dateObj.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit',
  });
  return `${date}, ${time}`;
}

function todayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Look up a resident by ID, return object or null */
function findResident(id) {
  return residents.find(r => r.id === id) || null;
}

/** Get display name for a medicine's resident */
function getResidentDisplay(med) {
  if (!med.residentId) return { name: 'Unassigned', room: '—' };
  const r = findResident(med.residentId);
  return r ? { name: r.name, room: r.room } : { name: med.residentName || 'Unknown', room: '—' };
}

// ═══════════════════════════════════════════════════════════════════════════════
//  TAB NAVIGATION
// ═══════════════════════════════════════════════════════════════════════════════

function switchTab(tabName) {
  activeTab = tabName;
  dom.tabBtns.forEach(btn => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
  dom.tabPanels.forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== tabName + 'Panel');
  });

  // Re-render the panel that was just switched to
  if (tabName === 'caretaker') renderCaretakerView();
  if (tabName === 'resident' || tabName === 'residents') renderResidentList();
  if (tabName === 'sms') renderSmsSection();
  if (tabName === 'dashboard') {
    renderMedList();
    renderStats();
  }
}

dom.tabBtns.forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// ═══════════════════════════════════════════════════════════════════════════════
//  DAILY RESET
// ═══════════════════════════════════════════════════════════════════════════════

function checkDailyReset() {
  const lastReset = loadFromStorage(STORAGE_KEYS.RESET_DATE, '');
  const today = todayStr();

  if (lastReset !== today) {
    medicines.forEach(med => {
      if (med.status === 'taken' || med.status === 'missed') {
        addHistoryEntry(med, med.status, med.statusUpdatedAt);
      }
      med.scheduledDate   = today;
      med.status          = 'upcoming';
      med.statusUpdatedAt = null;
    });
    triggeredAlarms = [];
    saveToStorage(STORAGE_KEYS.TRIGGERED_ALARMS, triggeredAlarms);
    saveToStorage(STORAGE_KEYS.MEDICINES, medicines);
    saveToStorage(STORAGE_KEYS.RESET_DATE, today);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
//  AUTOMATIC STATUS MANAGEMENT & ALARM ENGINE
// ═══════════════════════════════════════════════════════════════════════════════

const MISSED_GRACE_MS = 15 * 60 * 1000; // 15 minutes after scheduled time

/** Parse medicine's scheduledDate + time into a local Date object */
function getScheduledDateTime(med) {
  const dateStr = med.scheduledDate || todayStr();
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm]  = (med.time || '00:00').split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
}

/** Unique key for a scheduled occurrence so alarms never duplicate */
function getAlarmOccurrenceKey(med) {
  return `${med.id}__${med.scheduledDate || todayStr()}__${med.time}`;
}

/** Calculate status from actual scheduled date/time; never overwrite TAKEN */
function computeAutoStatus(med, now = new Date()) {
  if (med.status === 'taken') return 'taken';

  const schedTime = getScheduledDateTime(med);
  const elapsedMs = now.getTime() - schedTime.getTime();

  if (elapsedMs < 0) return 'upcoming';
  if (elapsedMs < MISSED_GRACE_MS) return 'due';
  return 'missed';
}

/**
 * Sync all medication statuses based on current time.
 * Updates DOM, records history on status changes, and fires alarm when DUE.
 */
function syncMedicationStatuses({ triggerAlarmOnDue = true } = {}) {
  const now = new Date();
  const today = todayStr();
  let changed = false;
  let dueMedToAlarm = null;

  medicines.forEach(med => {
    if (!med.scheduledDate) {
      med.scheduledDate = today;
      changed = true;
    }

    // Never overwrite a confirmed TAKEN status
    if (med.status === 'taken') return;

    const nextStatus = computeAutoStatus(med, now);
    if (med.status !== nextStatus) {
      med.status = nextStatus;
      med.statusUpdatedAt = now.toISOString();
      changed = true;

      if (nextStatus === 'due' || nextStatus === 'missed') {
        addHistoryEntry(med, nextStatus, med.statusUpdatedAt);
      }
    }

    if (nextStatus === 'due' && triggerAlarmOnDue) {
      const occKey = getAlarmOccurrenceKey(med);
      if (!triggeredAlarms.includes(occKey)) {
        triggeredAlarms.push(occKey);
        saveToStorage(STORAGE_KEYS.TRIGGERED_ALARMS, triggeredAlarms);
        if (!dueMedToAlarm) dueMedToAlarm = med;
      }
    }
  });

  if (changed) {
    saveToStorage(STORAGE_KEYS.MEDICINES, medicines);
  }

  renderMedList();
  renderStats();
  renderReminders();
  renderCaretakerView();

  if (dueMedToAlarm) {
    triggerMedicationAlarm(dueMedToAlarm, false);
  }
}

/** Play a two-tone Web Audio API chime (respects mute) */
function playAlarmChime() {
  if (isAlarmMuted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!alarmAudioCtx) alarmAudioCtx = new AudioCtx();
    if (alarmAudioCtx.state === 'suspended') {
      alarmAudioCtx.resume().catch(() => {});
    }

    const now = alarmAudioCtx.currentTime;
    const tones = [880, 1046.5];
    tones.forEach((freq, idx) => {
      const osc  = alarmAudioCtx.createOscillator();
      const gain = alarmAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);
      gain.gain.setValueAtTime(0.001, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.22 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.2);
      osc.connect(gain);
      gain.connect(alarmAudioCtx.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 0.21);
    });
  } catch (e) {
    console.warn('AudioContext chime skipped:', e);
  }
}

/** Announce reminder using browser text-to-speech (respects mute) */
function speakAlarmReminder(med, rd) {
  if (isAlarmMuted || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const roomPart = rd.room && rd.room !== '—' ? `, Room ${rd.room}` : '';
    const text = `Medication reminder for ${rd.name}${roomPart}. Time to take ${med.name}, ${med.dosage}, scheduled at ${formatTime(med.time)}.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate  = 0.95;
    utter.pitch = 1;
    window.speechSynthesis.speak(utter);
  } catch (e) {
    console.warn('SpeechSynthesis skipped:', e);
  }
}

/** Trigger the automatic alarm modal, sound, voice, and browser notification */
function triggerMedicationAlarm(med, isDemo = false) {
  if (!med) return;
  const rd = getResidentDisplay(med);
  activeAlarmMed = { med, isDemo };

  dom.alarmResidentName.textContent  = rd.name;
  dom.alarmRoomNumber.textContent    = rd.room !== '—' ? `Room ${rd.room}` : 'Not Assigned';
  dom.alarmMedName.textContent       = med.name;
  dom.alarmDosage.textContent        = med.dosage;
  dom.alarmScheduledTime.textContent = formatTime(med.time);
  dom.alarmDemoBadge.textContent     = isDemo ? 'DEMO TEST' : 'DUE NOW';
  dom.alarmTakeBtn.style.display     = med.id && !isDemo ? 'inline-flex' : 'none';

  updateMuteButtonsUI();
  dom.alarmModal.classList.add('open');

  clearInterval(alarmSoundTimer);
  playAlarmChime();
  speakAlarmReminder(med, rd);
  alarmSoundTimer = setInterval(() => {
    if (!isAlarmMuted) playAlarmChime();
  }, 2500);

  sendBrowserNotification(
    isDemo ? '🚨 Test Medication Alarm' : '🚨 Medication Due Now',
    `${rd.name} (Room ${rd.room}) — ${med.name} (${med.dosage}) at ${formatTime(med.time)}`
  );
}

/** Stop active alarm sound, speech, and close modal */
function stopAlarm() {
  clearInterval(alarmSoundTimer);
  alarmSoundTimer = null;
  if ('speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  }
  activeAlarmMed = null;
  if (dom.alarmModal) dom.alarmModal.classList.remove('open');
}

function updateMuteButtonsUI() {
  const label = isAlarmMuted ? '🔇 Muted' : '🔊 Sound On';
  if (dom.toggleMuteBtn) dom.toggleMuteBtn.textContent = label;
  if (dom.alarmMuteBtn)  dom.alarmMuteBtn.textContent  = isAlarmMuted ? '🔊 Unmute' : '🔇 Mute';
}

function toggleAlarmMute() {
  isAlarmMuted = !isAlarmMuted;
  saveToStorage(STORAGE_KEYS.ALARM_MUTED, isAlarmMuted);
  updateMuteButtonsUI();

  if (isAlarmMuted && 'speechSynthesis' in window) {
    try { window.speechSynthesis.cancel(); } catch (_) {}
  } else if (!isAlarmMuted && activeAlarmMed) {
    playAlarmChime();
    speakAlarmReminder(activeAlarmMed.med, getResidentDisplay(activeAlarmMed.med));
  }
  showToast(isAlarmMuted ? 'Alarm Muted' : 'Alarm Unmuted', isAlarmMuted ? 'Sound & voice announcements are muted.' : 'Sound & voice announcements enabled.', 'info', 2200);
}

dom.alarmStopBtn.addEventListener('click', stopAlarm);
dom.alarmMuteBtn.addEventListener('click', toggleAlarmMute);
dom.toggleMuteBtn.addEventListener('click', toggleAlarmMute);

dom.alarmTakeBtn.addEventListener('click', () => {
  if (activeAlarmMed && activeAlarmMed.med && activeAlarmMed.med.id && !activeAlarmMed.isDemo) {
    markMedicineTaken(activeAlarmMed.med.id);
  }
  stopAlarm();
});

dom.testAlarmBtn.addEventListener('click', () => {
  const candidate = medicines.find(m => m.status === 'due' || m.status === 'upcoming') || medicines[0];
  const now = new Date();
  const hh  = String(now.getHours()).padStart(2, '0');
  const mm  = String(now.getMinutes()).padStart(2, '0');

  const demoMed = candidate
    ? { ...candidate }
    : {
        id: null,
        residentName: 'Mary Thomas',
        residentRoom: '101A',
        name: 'Metformin 500mg',
        dosage: '1 tablet',
        time: `${hh}:${mm}`,
      };

  triggerMedicationAlarm(demoMed, true);
});

// ═══════════════════════════════════════════════════════════════════════════════
//  CLOCK
// ═══════════════════════════════════════════════════════════════════════════════

function updateClock() {
  const now = new Date();
  const h    = now.getHours();
  const m    = String(now.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  dom.clockDisplay.textContent = `${hour}:${m} ${ampm}`;
  const dateOpts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  dom.dateDisplay.textContent = now.toLocaleDateString('en-IN', dateOpts);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  TOAST NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════════

function showToast(title, message = '', type = 'info', duration = 3500) {
  const icons = { success: '✅', error: '❌', info: '💊', warning: '⚠️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `
    <span class="toast-icon" aria-hidden="true">${icons[type] || 'ℹ️'}</span>
    <div class="toast-content">
      <div class="toast-title">${escHtml(title)}</div>
      ${message ? `<div class="toast-msg">${escHtml(message)}</div>` : ''}
    </div>
  `;
  dom.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  CONFIRM MODAL
// ═══════════════════════════════════════════════════════════════════════════════

function openModal(title, bodyHtml, onConfirm, confirmText = 'Confirm', confirmClass = 'btn-danger') {
  dom.modalTitle.textContent = title;
  dom.modalBody.innerHTML = bodyHtml;
  dom.modalConfirm.textContent = confirmText;
  dom.modalConfirm.className = `btn ${confirmClass}`;
  confirmCallback = onConfirm;
  dom.modalOverlay.classList.add('open');
  dom.modalConfirm.focus();
}

function closeModal() {
  dom.modalOverlay.classList.remove('open');
  confirmCallback = null;
}

dom.modalConfirm.addEventListener('click', () => {
  if (typeof confirmCallback === 'function') confirmCallback();
  closeModal();
});

dom.modalCancel.addEventListener('click', closeModal);
dom.modalClose.addEventListener('click', closeModal);
dom.modalOverlay.addEventListener('click', e => { if (e.target === dom.modalOverlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); closeEditResidentModal(); closeEditCaretakerModal(); } });

// ═══════════════════════════════════════════════════════════════════════════════
//  RESIDENT MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

/** Add Resident Form Submit */
dom.addResidentForm.addEventListener('submit', e => {
  e.preventDefault();

  const resId   = dom.residentIdInput.value.trim().toUpperCase();
  const room    = dom.residentRoom.value.trim();
  const name    = dom.residentName.value.trim();
  const age     = parseInt(dom.residentAge.value, 10);
  const gender  = dom.residentGender.value;
  const contact = dom.residentContact.value.trim();

  if (!resId)  { showToast('Missing Field', 'Please enter a Resident ID.', 'warning'); dom.residentIdInput.focus(); return; }
  if (!room)   { showToast('Missing Field', 'Please enter a Room Number.', 'warning'); dom.residentRoom.focus(); return; }
  if (!name)   { showToast('Missing Field', 'Please enter the Full Name.', 'warning'); dom.residentName.focus(); return; }
  if (!age || age < 50 || age > 120) { showToast('Invalid Age', 'Age must be between 50 and 120.', 'warning'); dom.residentAge.focus(); return; }

  // Prevent duplicate Resident ID
  if (residents.some(r => r.id === resId)) {
    showToast('Duplicate ID', `Resident ID "${resId}" already exists.`, 'error');
    dom.residentIdInput.focus();
    return;
  }

  const resident = {
    id       : resId,
    room,
    name,
    age,
    gender,
    contact,
    createdAt: new Date().toISOString(),
  };

  residents.push(resident);
  saveToStorage(STORAGE_KEYS.RESIDENTS, residents);
  populateResidentDropdown();
  populateCaretakerResidentFilter();
  renderResidentList();
  renderResidentOverview();
  renderStats();
  renderSmsSection();

  dom.addResidentForm.reset();
  showToast('Resident Added!', `${name} has been registered.`, 'success');
});

/** Delete Resident */
function deleteResident(resId) {
  const res = findResident(resId);
  if (!res) return;

  const linkedCount = medicines.filter(m => m.residentId === resId).length;
  const extraMsg = linkedCount > 0
    ? `<p style="color:var(--danger);margin-top:8px;font-size:0.88rem;">⚠️ This will also remove <strong>${linkedCount}</strong> medicine(s) assigned to this resident.</p>`
    : '';

  openModal(
    'Remove Resident',
    `<p>Are you sure you want to remove resident <strong>${escHtml(res.name)}</strong> (${escHtml(res.id)})?</p>${extraMsg}<p style="color:var(--text-muted);margin-top:8px;font-size:0.85rem;">This action cannot be undone.</p>`,
    () => {
      // Remove linked medicines
      medicines = medicines.filter(m => m.residentId !== resId);
      saveToStorage(STORAGE_KEYS.MEDICINES, medicines);

      // Remove resident
      residents = residents.filter(r => r.id !== resId);
      saveToStorage(STORAGE_KEYS.RESIDENTS, residents);

      // Clean up resident from caretaker assignments
      caretakers.forEach(ct => {
        if (Array.isArray(ct.residentIds)) {
          ct.residentIds = ct.residentIds.filter(id => id !== resId);
        }
      });
      saveToStorage(STORAGE_KEYS.CARETAKERS, caretakers);

      populateResidentDropdown();
      populateCaretakerResidentFilter();
      renderResidentList();
      renderResidentOverview();
      renderMedList();
      renderStats();
      renderReminders();
      renderCaretakerView();
      renderSmsSection();
      showToast('Removed', `${res.name} has been removed.`, 'info');
    },
    '🗑 Remove',
    'btn-danger'
  );
}

/** Open Edit Resident Modal */
function openEditResidentModal(resId) {
  const res = findResident(resId);
  if (!res) return;

  dom.editResidentId.value       = res.id;
  dom.editResidentIdDisp.value   = res.id;
  dom.editResidentRoom.value     = res.room;
  dom.editResidentName.value     = res.name;
  dom.editResidentAge.value      = res.age;
  dom.editResidentGender.value   = res.gender;
  dom.editResidentContact.value  = res.contact || '';

  dom.editResidentModal.classList.add('open');
  dom.editResidentName.focus();
}

function closeEditResidentModal() {
  dom.editResidentModal.classList.remove('open');
}

dom.editResidentClose.addEventListener('click', closeEditResidentModal);
dom.editResidentCancel.addEventListener('click', closeEditResidentModal);
dom.editResidentModal.addEventListener('click', e => {
  if (e.target === dom.editResidentModal) closeEditResidentModal();
});

/** Edit Resident Form Submit */
dom.editResidentForm.addEventListener('submit', e => {
  e.preventDefault();

  const resId   = dom.editResidentId.value;
  const room    = dom.editResidentRoom.value.trim();
  const name    = dom.editResidentName.value.trim();
  const age     = parseInt(dom.editResidentAge.value, 10);
  const gender  = dom.editResidentGender.value;
  const contact = dom.editResidentContact.value.trim();

  if (!room) { showToast('Missing Field', 'Please enter a Room Number.', 'warning'); return; }
  if (!name) { showToast('Missing Field', 'Please enter the Full Name.', 'warning'); return; }
  if (!age || age < 50 || age > 120) { showToast('Invalid Age', 'Age must be between 50 and 120.', 'warning'); return; }

  const idx = residents.findIndex(r => r.id === resId);
  if (idx === -1) return;

  const oldName = residents[idx].name;
  residents[idx] = { ...residents[idx], room, name, age, gender, contact };
  saveToStorage(STORAGE_KEYS.RESIDENTS, residents);

  // Update residentName on all linked medicines
  medicines.forEach(med => {
    if (med.residentId === resId) {
      med.residentName = name;
      med.residentRoom = room;
    }
  });
  saveToStorage(STORAGE_KEYS.MEDICINES, medicines);

  populateResidentDropdown();
  populateCaretakerResidentFilter();
  renderResidentList();
  renderResidentOverview();
  renderMedList();
  renderCaretakerView();
  renderSmsSection();
  closeEditResidentModal();
  showToast('Resident Updated!', `${name}'s details have been saved.`, 'success');
});

/** Render Resident Cards */
function renderResidentList() {
  const query = residentSearchQ.toLowerCase();
  const filtered = residents.filter(r =>
    r.name.toLowerCase().includes(query) ||
    r.id.toLowerCase().includes(query) ||
    r.room.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    dom.residentList.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <span class="empty-icon">👥</span>
        <p>${query ? 'No residents match your search.' : 'No residents registered yet.<br/>Use the form above to add one.'}</p>
      </div>`;
    return;
  }

  dom.residentList.innerHTML = filtered.map(r => {
    const medCount = medicines.filter(m => m.residentId === r.id).length;
    return `
      <div class="resident-card" data-id="${escHtml(r.id)}">
        <div class="rc-header">
          <div class="rc-avatar" aria-hidden="true">${r.gender === 'Female' ? '👩' : r.gender === 'Male' ? '👴' : '🧑'}</div>
          <div class="rc-id-badge">${escHtml(r.id)}</div>
        </div>
        <div class="rc-body">
          <div class="rc-name">${escHtml(r.name)}</div>
          <div class="rc-meta">
            <span class="meta-tag tag-room">🚪 Room ${escHtml(r.room)}</span>
            <span class="meta-tag tag-age">🎂 Age ${escHtml(String(r.age))}</span>
            <span class="meta-tag tag-gender">${r.gender === 'Female' ? '♀' : r.gender === 'Male' ? '♂' : '⚧'} ${escHtml(r.gender)}</span>
          </div>
          ${r.contact ? `<div class="rc-contact">📞 ${escHtml(r.contact)}</div>` : ''}
          <div class="rc-med-count">${medCount === 0 ? 'No medicines assigned' : `${medCount} medicine${medCount > 1 ? 's' : ''} scheduled`}</div>
        </div>
        <div class="rc-actions">
          <button class="btn btn-ghost btn-sm" onclick="openEditResidentModal('${escHtml(r.id)}')" aria-label="Edit ${escHtml(r.name)}">✏️ Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteResident('${escHtml(r.id)}')" aria-label="Delete ${escHtml(r.name)}">🗑 Delete</button>
        </div>
      </div>`;
  }).join('');
}

/** Render Resident Overview Stats */
function renderResidentOverview() {
  const total   = residents.length;
  const male    = residents.filter(r => r.gender === 'Male').length;
  const female  = residents.filter(r => r.gender === 'Female').length;
  const withMed = residents.filter(r => medicines.some(m => m.residentId === r.id)).length;

  dom.ovTotal.textContent   = total;
  dom.ovMale.textContent    = male;
  dom.ovFemale.textContent  = female;
  dom.ovWithMeds.textContent = withMed;
}

/** Populate resident dropdown in Add Medicine form */
function populateResidentDropdown() {
  const current = dom.medResident.value;
  dom.medResident.innerHTML = '<option value="">— Select Resident —</option>';
  residents.forEach(r => {
    const opt = document.createElement('option');
    opt.value = r.id;
    opt.textContent = `${r.name} (${r.id}) — Room ${r.room}`;
    if (r.id === current) opt.selected = true;
    dom.medResident.appendChild(opt);
  });
}

/** Populate caretaker resident filter dropdown */
function populateCaretakerResidentFilter() {
  const current = dom.ctResidentFilter.value;
  dom.ctResidentFilter.innerHTML = '<option value="all">All Residents</option>';
  residents.forEach(r => {
    const opt = document.createElement('option');
    opt.value = r.id;
    opt.textContent = `${r.name} — Room ${r.room}`;
    if (r.id === current) opt.selected = true;
    dom.ctResidentFilter.appendChild(opt);
  });
}

/** Search residents */
dom.residentSearch.addEventListener('input', e => {
  residentSearchQ = e.target.value.trim();
  renderResidentList();
});

// ═══════════════════════════════════════════════════════════════════════════════
//  MEDICINES — CRUD
// ═══════════════════════════════════════════════════════════════════════════════

dom.form.addEventListener('submit', e => {
  e.preventDefault();

  const residentId = dom.medResident.value;
  const name       = dom.medName.value.trim();
  const dosage     = dom.medDosage.value.trim();
  const time       = dom.medTime.value;
  const freq       = dom.medFreq.value;
  const category   = dom.medCategory.value;
  const notes      = dom.medNotes.value.trim();

  // Validation
  if (!residentId) {
    showToast('Missing Field', 'Please select a resident.', 'warning');
    dom.medResident.focus();
    return;
  }
  // Verify resident still exists
  const resident = findResident(residentId);
  if (!resident) {
    showToast('Invalid Resident', 'Selected resident not found. Please refresh.', 'error');
    populateResidentDropdown();
    return;
  }
  if (!name)   { showToast('Missing Field', 'Please enter a medicine name.', 'warning'); dom.medName.focus(); return; }
  if (!dosage) { showToast('Missing Field', 'Please enter the dosage.', 'warning'); dom.medDosage.focus(); return; }
  if (!time)   { showToast('Missing Field', 'Please select a time.', 'warning'); dom.medTime.focus(); return; }

  const scheduledDate = todayStr();
  const med = {
    id             : uid(),
    residentId     : resident.id,
    residentName   : resident.name,
    residentRoom   : resident.room,
    name,
    dosage,
    time,
    scheduledDate,
    freq,
    category,
    notes,
    status         : computeAutoStatus({ time, scheduledDate, status: 'upcoming' }),
    createdAt      : new Date().toISOString(),
    statusUpdatedAt: null,
  };

  medicines.push(med);
  saveToStorage(STORAGE_KEYS.MEDICINES, medicines);

  if (med.status === 'due' || med.status === 'missed') {
    addHistoryEntry(med, med.status, med.createdAt);
  }

  dom.form.reset();
  // Restore resident dropdown options after reset
  populateResidentDropdown();
  syncMedicationStatuses({ triggerAlarmOnDue: true });
  renderResidentOverview();
  renderSmsSection();
  showToast('Medicine Added!', `${name} scheduled for ${resident.name}.`, 'success');
});

/** Confirm medicine was administered (sets TAKEN; cannot be overwritten by timer) */
function markMedicineTaken(id) {
  const med = medicines.find(m => m.id === id);
  if (!med) return;

  med.status = 'taken';
  med.statusUpdatedAt = new Date().toISOString();

  saveToStorage(STORAGE_KEYS.MEDICINES, medicines);
  addHistoryEntry(med, 'taken', med.statusUpdatedAt);

  if (activeAlarmMed && activeAlarmMed.med && activeAlarmMed.med.id === id) {
    stopAlarm();
  }

  renderMedList();
  renderStats();
  renderReminders();
  renderCaretakerView();

  const resInfo = med.residentName ? ` (${med.residentName})` : '';
  showToast('✅ Taken', `${med.name}${resInfo} confirmed as taken.`, 'success');
}

function updateMedStatus(id, status) {
  if (status === 'taken') markMedicineTaken(id);
}

/** Delete a medicine */
function deleteMedicine(id) {
  const med = medicines.find(m => m.id === id);
  if (!med) return;

  openModal(
    'Remove Medicine',
    `<p>Remove <strong>${escHtml(med.name)}</strong> from the schedule?</p><p style="color:var(--text-muted);margin-top:8px;font-size:0.88rem;">This action cannot be undone.</p>`,
    () => {
      medicines = medicines.filter(m => m.id !== id);
      saveToStorage(STORAGE_KEYS.MEDICINES, medicines);
      renderMedList();
      renderStats();
      renderReminders();
      renderResidentOverview();
      renderCaretakerView();
      renderSmsSection();
      showToast('Removed', `${med.name} has been removed.`, 'info');
    },
    '🗑 Remove',
    'btn-danger'
  );
}

/** Reset a medicine back to pending */
function resetMedStatus(id) {
  const med = medicines.find(m => m.id === id);
  if (!med) return;
  med.status = 'pending';
  med.statusUpdatedAt = null;
  saveToStorage(STORAGE_KEYS.MEDICINES, medicines);
  renderMedList();
  renderStats();
  renderReminders();
  renderCaretakerView();
  showToast('Reset', `${med.name} reset to pending.`, 'info');
}

// ═══════════════════════════════════════════════════════════════════════════════
//  RENDER — MEDICINE LIST (Dashboard)
// ═══════════════════════════════════════════════════════════════════════════════

function renderMedList() {
  const query = searchQuery.toLowerCase();
  const filtered = medicines.filter(m =>
    m.name.toLowerCase().includes(query) ||
    m.dosage.toLowerCase().includes(query) ||
    (m.category || '').toLowerCase().includes(query) ||
    (m.residentName || '').toLowerCase().includes(query) ||
    (m.residentRoom || '').toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    dom.medList.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">💊</span>
        <p>${query ? 'No medicines match your search.' : 'No medicines scheduled yet.<br/>Use the form above to add one.'}</p>
      </div>`;
    return;
  }

  const sorted = [...filtered].sort((a, b) => {
    const statusOrder = { due: 0, upcoming: 1, missed: 2, taken: 3 };
    const oa = statusOrder[a.status] ?? 4;
    const ob = statusOrder[b.status] ?? 4;
    if (oa !== ob) return oa - ob;
    return a.time.localeCompare(b.time);
  });

  const statusMeta = {
    upcoming: { label: '⏳ Upcoming', badge: 'badge-upcoming' },
    due     : { label: '🔔 Due',      badge: 'badge-due' },
    taken   : { label: '✅ Taken',    badge: 'badge-taken' },
    missed  : { label: '❌ Missed',   badge: 'badge-missed' },
  };

  dom.medList.innerHTML = sorted.map(med => {
    const meta        = statusMeta[med.status] || statusMeta.upcoming;
    const statusClass = `status-${med.status}`;
    const rd          = getResidentDisplay(med);

    const actionBtns = med.status !== 'taken'
      ? `<button class="btn btn-success btn-sm" onclick="markMedicineTaken('${med.id}')" aria-label="Mark ${escHtml(med.name)} as taken">✅ Mark Taken</button>`
      : '';

    return `
      <article class="med-item ${statusClass}" data-id="${med.id}">
        <div class="med-info">
          <div class="med-name">${escHtml(med.name)}</div>
          <div class="med-meta">
            <span class="meta-tag tag-resident">👤 ${escHtml(rd.name)}${rd.room !== '—' ? ` · 🚪${escHtml(rd.room)}` : ''}</span>
            <span class="meta-tag tag-dosage">💊 ${escHtml(med.dosage)}</span>
            <span class="meta-tag tag-time">🕐 ${formatTime(med.time)}</span>
            <span class="meta-tag tag-freq">🔁 ${escHtml(med.freq)}</span>
            <span class="status-badge ${meta.badge}">${meta.label}</span>
          </div>
          ${med.notes ? `<div style="font-size:0.78rem;color:var(--text-muted);margin-top:5px;">📝 ${escHtml(med.notes)}</div>` : ''}
        </div>
        <div class="med-actions">
          ${actionBtns}
          <button class="btn btn-ghost btn-sm" onclick="deleteMedicine('${med.id}')" aria-label="Delete ${escHtml(med.name)}">🗑</button>
        </div>
      </article>`;
  }).join('');
}

// ═══════════════════════════════════════════════════════════════════════════════
//  RENDER — STATS
// ═══════════════════════════════════════════════════════════════════════════════

function renderStats() {
  const total    = medicines.length;
  const upcoming = medicines.filter(m => m.status === 'upcoming').length;
  const due      = medicines.filter(m => m.status === 'due').length;
  const taken    = medicines.filter(m => m.status === 'taken').length;
  const missed   = medicines.filter(m => m.status === 'missed').length;

  dom.statResidents.textContent = residents.length;
  dom.statTotal.textContent     = total;
  dom.statUpcoming.textContent  = upcoming;
  dom.statDue.textContent       = due;
  dom.statTaken.textContent     = taken;
  dom.statMissed.textContent    = missed;

  const pct = total > 0 ? Math.round((taken / total) * 100) : 0;
  dom.progressBar.style.width = `${pct}%`;
  dom.progressBarWrap.setAttribute('aria-valuenow', pct);
  dom.progressText.textContent = `${taken} / ${total} taken (${pct}%)`;
}

// ═══════════════════════════════════════════════════════════════════════════════
//  RENDER — REMINDERS
// ═══════════════════════════════════════════════════════════════════════════════

function renderReminders() {
  const now = new Date();

  const active = medicines
    .filter(m => m.status === 'due' || m.status === 'upcoming')
    .map(m => {
      const sched = getScheduledDateTime(m);
      const diffMins = Math.round((sched.getTime() - now.getTime()) / 60000);
      return { ...m, diffMins };
    })
    .sort((a, b) => a.diffMins - b.diffMins);

  // Highlight Next Medicine Reminder
  if (dom.nextReminderBox) {
    if (active.length === 0) {
      dom.nextReminderBox.className = 'next-reminder-box';
      dom.nextReminderBox.innerHTML = `
        <div class="next-reminder-label"><span>Next Medicine Reminder</span><span>—</span></div>
        <div class="next-reminder-title">All scheduled medicines handled for now</div>
        <div class="next-reminder-sub">Add a medicine or wait for the next scheduled dose.</div>`;
    } else {
      const next = active[0];
      const rd   = getResidentDisplay(next);
      const isDue = next.status === 'due';
      const timingText = isDue
        ? (next.diffMins === 0 ? 'Due right now!' : `Due (${Math.abs(next.diffMins)}m ago)`)
        : (next.diffMins >= 60
            ? `In ${Math.floor(next.diffMins / 60)}h ${next.diffMins % 60}m`
            : `In ${next.diffMins}m`);

      dom.nextReminderBox.className = `next-reminder-box${isDue ? ' is-due' : ''}`;
      dom.nextReminderBox.innerHTML = `
        <div class="next-reminder-label">
          <span>${isDue ? '🚨 Due Medication Alert' : '⏰ Next Medicine Reminder'}</span>
          <span>${escHtml(timingText)}</span>
        </div>
        <div class="next-reminder-title">${escHtml(next.name)} — ${escHtml(next.dosage)}</div>
        <div class="next-reminder-sub">👤 ${escHtml(rd.name)} · 🚪 Room ${escHtml(rd.room)} · 🕐 ${formatTime(next.time)}</div>`;
    }
  }

  const listItems = active.slice(0, 8);
  if (listItems.length === 0) {
    dom.reminderList.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🎉</span>
        <p>No upcoming or due medicines right now.<br/>Great job!</p>
      </div>`;
    return;
  }

  dom.reminderList.innerHTML = listItems.map(m => {
    const isDue = m.status === 'due';
    const rd    = getResidentDisplay(m);

    let itemClass      = 'reminder-item';
    let dotClass       = 'reminder-dot dot-warning';
    let countdownClass = 'countdown-warning';
    let countdownText  = '';

    if (isDue) {
      itemClass     += ' due-now';
      dotClass       = 'reminder-dot dot-danger';
      countdownClass = 'countdown-danger';
      countdownText  = m.diffMins === 0 ? 'Due now!' : `Due (${Math.abs(m.diffMins)}m)`;
    } else {
      itemClass += ' upcoming';
      const hrs  = Math.floor(m.diffMins / 60);
      const mins = m.diffMins % 60;
      countdownText = hrs > 0 ? `In ${hrs}h ${mins}m` : `In ${mins}m`;
    }

    return `
      <div class="${itemClass}" role="listitem">
        <div class="${dotClass}" aria-hidden="true"></div>
        <div class="reminder-text">
          <div class="reminder-med-name">${escHtml(m.name)}</div>
          <div class="reminder-time-text">👤 ${escHtml(rd.name)} (🚪 ${escHtml(rd.room)}) · ${escHtml(m.dosage)} · ${formatTime(m.time)}</div>
        </div>
        <span class="reminder-countdown ${countdownClass}" aria-label="${countdownText}">${escHtml(countdownText)}</span>
      </div>`;
  }).join('');
}

// ═══════════════════════════════════════════════════════════════════════════════
//  RENDER — CARETAKER VIEW
// ═══════════════════════════════════════════════════════════════════════════════

function renderCaretakerView() {
  let filtered = [...medicines];

  // Filter by resident
  if (ctResidentFilter !== 'all') {
    filtered = filtered.filter(m => m.residentId === ctResidentFilter);
  }

  // Filter by status
  if (ctFilterMode !== 'all') {
    filtered = filtered.filter(m => m.status === ctFilterMode);
  }

  // Sort: by resident name, then by time
  filtered.sort((a, b) => {
    const ra = (a.residentName || 'Unassigned').localeCompare(b.residentName || 'Unassigned');
    return ra !== 0 ? ra : a.time.localeCompare(b.time);
  });

  // Summary numbers (from full filtered by resident only, not status)
  let base = ctResidentFilter !== 'all'
    ? medicines.filter(m => m.residentId === ctResidentFilter)
    : medicines;

  dom.ctSumTotal.textContent    = base.length;
  dom.ctSumUpcoming.textContent = base.filter(m => m.status === 'upcoming').length;
  dom.ctSumDue.textContent      = base.filter(m => m.status === 'due').length;
  dom.ctSumTaken.textContent    = base.filter(m => m.status === 'taken').length;
  dom.ctSumMissed.textContent   = base.filter(m => m.status === 'missed').length;

  if (filtered.length === 0) {
    dom.caretakerBody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center;padding:36px;color:var(--text-muted);">
          <span style="font-size:2rem;display:block;margin-bottom:8px;">🩺</span>
          No medicines found for the selected filter.
        </td>
      </tr>`;
    return;
  }

  const ctStatusMeta = {
    upcoming: { emoji: '⏳', label: 'Upcoming', badge: 'badge-upcoming' },
    due     : { emoji: '🔔', label: 'Due',      badge: 'badge-due' },
    taken   : { emoji: '✅', label: 'Taken',    badge: 'badge-taken' },
    missed  : { emoji: '❌', label: 'Missed',   badge: 'badge-missed' },
  };

  dom.caretakerBody.innerHTML = filtered.map(med => {
    const meta       = ctStatusMeta[med.status] || ctStatusMeta.upcoming;
    const rd         = getResidentDisplay(med);
    const actionCell = med.status !== 'taken'
      ? `<button class="btn btn-success btn-sm" onclick="markMedicineTaken('${med.id}')" aria-label="Confirm ${escHtml(med.name)} taken">✅ Taken</button>`
      : `<span style="font-size:0.78rem;color:var(--text-muted);">Confirmed</span>`;

    return `
      <tr>
        <td><strong>${escHtml(rd.name)}</strong></td>
        <td><span class="meta-tag tag-room">🚪 ${escHtml(rd.room)}</span></td>
        <td>${escHtml(med.name)}${med.notes ? `<br/><span style="font-size:0.73rem;color:var(--text-muted);">📝 ${escHtml(med.notes)}</span>` : ''}</td>
        <td>${escHtml(med.dosage)}</td>
        <td>${formatTime(med.time)}</td>
        <td>${escHtml(med.freq)}</td>
        <td><span class="status-badge ${meta.badge}">${meta.emoji} ${meta.label}</span></td>
        <td>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${actionCell}
          </div>
        </td>
      </tr>`;
  }).join('');
}

// Caretaker filter buttons
dom.ctFilterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    ctFilterMode = btn.dataset.ctfilter;
    dom.ctFilterBtns.forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
    renderCaretakerView();
  });
});

// Caretaker resident dropdown
dom.ctResidentFilter.addEventListener('change', () => {
  ctResidentFilter = dom.ctResidentFilter.value;
  renderCaretakerView();
});

// ═══════════════════════════════════════════════════════════════════════════════
//  HISTORY
// ═══════════════════════════════════════════════════════════════════════════════

function addHistoryEntry(med, status, timestamp) {
  const rd            = getResidentDisplay(med);
  const scheduledDate = med.scheduledDate || todayStr();
  const entry = {
    id           : uid(),
    medId        : med.id,
    residentId   : med.residentId || null,
    residentName : med.residentName || rd.name,
    residentRoom : med.residentRoom || rd.room,
    name         : med.name,
    dosage       : med.dosage,
    time         : med.time,
    scheduledDate,
    category     : med.category,
    status,
    timestamp    : timestamp || new Date().toISOString(),
  };

  // Prevent duplicate history entries for the same scheduled occurrence & status
  const duplicate = history.find(h => {
    if (h.medId !== med.id || h.status !== status) return false;
    const hDate = h.scheduledDate || (h.timestamp ? h.timestamp.slice(0, 10) : '');
    return hDate === scheduledDate;
  });
  if (!duplicate) {
    history.unshift(entry);
    if (history.length > 200) history = history.slice(0, 200);
    saveToStorage(STORAGE_KEYS.HISTORY, history);
    renderHistory();
  }
}

function renderHistory() {
  const filtered = filterMode === 'all'
    ? history
    : history.filter(h => h.status === filterMode);

  if (filtered.length === 0) {
    dom.historyBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center;padding:32px;color:var(--text-muted);">
          <span style="font-size:2rem;display:block;margin-bottom:8px;">📜</span>
          No ${filterMode === 'all' ? '' : filterMode + ' '}history found.
        </td>
      </tr>`;
    return;
  }

  dom.historyBody.innerHTML = filtered.map(h => {
    const badgeClass  = `badge-${h.status}`;
    const statusLabel = h.status.charAt(0).toUpperCase() + h.status.slice(1);
    const emoji       = h.status === 'taken' ? '✅' : h.status === 'due' ? '🔔' : '❌';
    const resName     = h.residentName || 'Unassigned';
    const resRoom     = h.residentRoom || '—';
    return `
      <tr>
        <td>
          <strong>${escHtml(resName)}</strong>
          ${resRoom !== '—' ? `<br/><span style="font-size:0.73rem;color:var(--text-muted);">🚪 Room ${escHtml(resRoom)}</span>` : ''}
        </td>
        <td>
          <strong>${escHtml(h.name)}</strong>
          ${h.category ? `<br/><span style="font-size:0.73rem;color:var(--text-muted);">${escHtml(h.category)}</span>` : ''}
        </td>
        <td>${escHtml(h.dosage)}</td>
        <td>${formatTime(h.time)}</td>
        <td><span class="status-badge ${badgeClass}">${emoji} ${statusLabel}</span></td>
        <td style="color:var(--text-secondary);font-size:0.83rem;">${formatDateTime(new Date(h.timestamp))}</td>
      </tr>`;
  }).join('');
}

dom.filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterMode = btn.dataset.filter;
    dom.filterBtns.forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });
    renderHistory();
  });
});

dom.clearHistoryBtn.addEventListener('click', () => {
  if (history.length === 0) { showToast('Nothing to Clear', 'History is already empty.', 'info'); return; }
  openModal(
    'Clear History',
    '<p>Are you sure you want to clear all medication history?</p><p style="color:var(--text-muted);margin-top:8px;font-size:0.88rem;">This cannot be undone.</p>',
    () => {
      history = [];
      saveToStorage(STORAGE_KEYS.HISTORY, history);
      renderHistory();
      showToast('History Cleared', 'All medication history has been removed.', 'info');
    },
    '🗑 Clear All',
    'btn-danger'
  );
});

// ═══════════════════════════════════════════════════════════════════════════════
//  SEARCH
// ═══════════════════════════════════════════════════════════════════════════════

dom.medSearch.addEventListener('input', e => {
  searchQuery = e.target.value.trim();
  renderMedList();
});

dom.refreshBtn.addEventListener('click', () => {
  syncMedicationStatuses({ triggerAlarmOnDue: true });
  showToast('Reminders Refreshed', 'Statuses and reminders updated.', 'info', 2000);
});

// ═══════════════════════════════════════════════════════════════════════════════
//  BROWSER NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════════

function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
  }
}

function sendBrowserNotification(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body, icon: '' });
  }
}

function checkDueNow() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  medicines.forEach(med => {
    if (med.status !== 'pending') return;
    const [mh, mm] = med.time.split(':').map(Number);
    if (mh === h && mm === m) {
      const resName = med.residentName ? `for ${med.residentName}` : '';
      sendBrowserNotification('💊 Medication Reminder', `Time to take ${med.name} ${resName} — ${med.dosage}`);
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
//  CARETAKER CONTACT MANAGEMENT & SMS NOTIFICATION DEMO
// ═══════════════════════════════════════════════════════════════════════════════

/** Render resident checkboxes inside a container */
function renderResidentCheckboxes(container, selectedIds = []) {
  if (!container) return;
  if (residents.length === 0) {
    container.innerHTML = '<p class="rc-empty-hint">No residents registered yet. Add residents in the Residents tab.</p>';
    return;
  }

  container.innerHTML = residents.map(r => {
    const checked = selectedIds.includes(r.id) ? 'checked' : '';
    return `
      <label class="rc-check-item">
        <input type="checkbox" value="${escHtml(r.id)}" ${checked} />
        <span><strong>${escHtml(r.name)}</strong> (${escHtml(r.id)}) — Room ${escHtml(r.room)}</span>
      </label>`;
  }).join('');
}

/** Read checked resident IDs from a checkbox container */
function getCheckedResidentIds(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);
}

/** Add Caretaker Contact Form Submit */
dom.addCaretakerForm.addEventListener('submit', e => {
  e.preventDefault();

  const name        = dom.caretakerName.value.trim();
  const phone       = dom.caretakerPhone.value.trim();
  const residentIds = getCheckedResidentIds(dom.caretakerResidentsList);

  if (!name) {
    showToast('Missing Field', 'Please enter the caretaker name.', 'warning');
    dom.caretakerName.focus();
    return;
  }
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    showToast('Invalid Number', 'Please enter a valid mobile number.', 'warning');
    dom.caretakerPhone.focus();
    return;
  }

  const caretaker = {
    id         : uid(),
    name,
    phone,
    residentIds,
    createdAt  : new Date().toISOString(),
  };

  caretakers.push(caretaker);
  saveToStorage(STORAGE_KEYS.CARETAKERS, caretakers);

  dom.addCaretakerForm.reset();
  renderSmsSection();
  showToast('Caretaker Added!', `${name} (${phone}) saved.`, 'success');
});

/** Render Registered Caretaker Contacts */
function renderCaretakerContacts() {
  if (!dom.caretakerContactList) return;

  if (caretakers.length === 0) {
    dom.caretakerContactList.innerHTML = `
      <div class="empty-state" style="padding:20px;">
        <span class="empty-icon">📞</span>
        <p>No caretakers added yet.<br/>Add a caretaker above and assign residents.</p>
      </div>`;
    return;
  }

  dom.caretakerContactList.innerHTML = caretakers.map(ct => {
    const assigned = (ct.residentIds || [])
      .map(id => findResident(id))
      .filter(Boolean);

    const assignedHtml = assigned.length > 0
      ? assigned.map(r => `<span class="meta-tag tag-resident">👤 ${escHtml(r.name)} · 🚪${escHtml(r.room)}</span>`).join('')
      : '<span style="font-size:0.78rem;color:var(--text-muted);">No residents assigned yet</span>';

    return `
      <div class="caretaker-card" data-id="${escHtml(ct.id)}">
        <div class="cc-top">
          <div>
            <div class="cc-name">🩺 ${escHtml(ct.name)}</div>
            <div class="cc-phone">📱 ${escHtml(ct.phone)}</div>
          </div>
          <div class="cc-actions">
            <button class="btn btn-ghost btn-sm" onclick="openEditCaretakerModal('${escHtml(ct.id)}')" aria-label="Edit ${escHtml(ct.name)}">✏️ Edit</button>
            <button class="btn btn-danger btn-sm" onclick="deleteCaretaker('${escHtml(ct.id)}')" aria-label="Delete ${escHtml(ct.name)}">🗑</button>
          </div>
        </div>
        <div class="cc-residents">${assignedHtml}</div>
      </div>`;
  }).join('');
}

/** Open Edit Caretaker Modal */
function openEditCaretakerModal(ctId) {
  const ct = caretakers.find(c => c.id === ctId);
  if (!ct) return;

  dom.editCaretakerId.value    = ct.id;
  dom.editCaretakerName.value  = ct.name;
  dom.editCaretakerPhone.value = ct.phone;
  renderResidentCheckboxes(dom.editCaretakerResidentsList, ct.residentIds || []);

  dom.editCaretakerModal.classList.add('open');
  dom.editCaretakerName.focus();
}

function closeEditCaretakerModal() {
  if (dom.editCaretakerModal) dom.editCaretakerModal.classList.remove('open');
}

dom.editCaretakerClose.addEventListener('click', closeEditCaretakerModal);
dom.editCaretakerCancel.addEventListener('click', closeEditCaretakerModal);
dom.editCaretakerModal.addEventListener('click', e => {
  if (e.target === dom.editCaretakerModal) closeEditCaretakerModal();
});

dom.editCaretakerForm.addEventListener('submit', e => {
  e.preventDefault();

  const ctId        = dom.editCaretakerId.value;
  const name        = dom.editCaretakerName.value.trim();
  const phone       = dom.editCaretakerPhone.value.trim();
  const residentIds = getCheckedResidentIds(dom.editCaretakerResidentsList);

  if (!name) {
    showToast('Missing Field', 'Please enter the caretaker name.', 'warning');
    return;
  }
  if (!phone || phone.replace(/\D/g, '').length < 7) {
    showToast('Invalid Number', 'Please enter a valid mobile number.', 'warning');
    return;
  }

  const idx = caretakers.findIndex(c => c.id === ctId);
  if (idx === -1) return;

  caretakers[idx] = { ...caretakers[idx], name, phone, residentIds };
  saveToStorage(STORAGE_KEYS.CARETAKERS, caretakers);

  closeEditCaretakerModal();
  renderSmsSection();
  showToast('Caretaker Updated!', `${name}'s contact details saved.`, 'success');
});

/** Delete Caretaker */
function deleteCaretaker(ctId) {
  const ct = caretakers.find(c => c.id === ctId);
  if (!ct) return;

  openModal(
    'Remove Caretaker',
    `<p>Remove caretaker <strong>${escHtml(ct.name)}</strong> (${escHtml(ct.phone)})?</p><p style="color:var(--text-muted);margin-top:8px;font-size:0.85rem;">Existing SMS demo history will be preserved.</p>`,
    () => {
      caretakers = caretakers.filter(c => c.id !== ctId);
      saveToStorage(STORAGE_KEYS.CARETAKERS, caretakers);
      renderSmsSection();
      showToast('Removed', `${ct.name} has been removed.`, 'info');
    },
    '🗑 Remove',
    'btn-danger'
  );
}

/** Populate SMS Medicine and Caretaker Dropdowns */
function populateSmsSelectors() {
  if (!dom.smsMedSelect || !dom.smsCaretakerSelect) return;

  const prevMed = dom.smsMedSelect.value;
  dom.smsMedSelect.innerHTML = '<option value="">— Select Medicine —</option>';
  medicines.forEach(med => {
    const rd  = getResidentDisplay(med);
    const opt = document.createElement('option');
    opt.value = med.id;
    opt.textContent = `${rd.name} (Room ${rd.room}) — ${med.name} (${med.dosage}) @ ${formatTime(med.time)}`;
    if (med.id === prevMed) opt.selected = true;
    dom.smsMedSelect.appendChild(opt);
  });

  const prevCt = dom.smsCaretakerSelect.value;
  dom.smsCaretakerSelect.innerHTML = '<option value="">— Select Caretaker —</option>';
  caretakers.forEach(ct => {
    const opt = document.createElement('option');
    opt.value = ct.id;
    opt.textContent = `${ct.name} (${ct.phone})`;
    if (ct.id === prevCt) opt.selected = true;
    dom.smsCaretakerSelect.appendChild(opt);
  });

  updatePhoneRecipientLabel();
}

/** Auto-select assigned caretaker when a medicine is chosen */
dom.smsMedSelect.addEventListener('change', () => {
  const med = medicines.find(m => m.id === dom.smsMedSelect.value);
  if (med && med.residentId) {
    const assignedCt = caretakers.find(ct =>
      Array.isArray(ct.residentIds) && ct.residentIds.includes(med.residentId)
    );
    if (assignedCt) {
      dom.smsCaretakerSelect.value = assignedCt.id;
    }
  }
  updatePhoneRecipientLabel();
});

dom.smsCaretakerSelect.addEventListener('change', updatePhoneRecipientLabel);

function updatePhoneRecipientLabel() {
  if (!dom.phoneRecipientLabel) return;
  const ct = caretakers.find(c => c.id === dom.smsCaretakerSelect.value);
  dom.phoneRecipientLabel.textContent = ct
    ? `To: ${ct.name} (${ct.phone})`
    : 'Select a caretaker & medicine';
}

/** Send Test SMS (Demo) */
dom.sendTestSmsBtn.addEventListener('click', () => {
  const medId = dom.smsMedSelect.value;
  const ctId  = dom.smsCaretakerSelect.value;

  if (!medId) {
    showToast('Select Medicine', 'Please select a scheduled medicine first.', 'warning');
    dom.smsMedSelect.focus();
    return;
  }
  if (!ctId) {
    showToast('Select Caretaker', 'Please add and select a caretaker contact.', 'warning');
    dom.smsCaretakerSelect.focus();
    return;
  }

  const med = medicines.find(m => m.id === medId);
  const ct  = caretakers.find(c => c.id === ctId);
  if (!med || !ct) return;

  const rd = getResidentDisplay(med);
  const entry = {
    id            : uid(),
    residentId    : med.residentId || null,
    residentName  : rd.name,
    residentRoom  : rd.room,
    medId         : med.id,
    medName       : med.name,
    dosage        : med.dosage,
    scheduledTime : med.time,
    caretakerId   : ct.id,
    caretakerName : ct.name,
    caretakerPhone: ct.phone,
    label         : 'DEMO – NOT ACTUALLY SENT',
    timestamp     : new Date().toISOString(),
  };

  smsHistory.unshift(entry);
  if (smsHistory.length > 100) smsHistory = smsHistory.slice(0, 100);
  saveToStorage(STORAGE_KEYS.SMS_HISTORY, smsHistory);

  renderSmsPhonePreview(entry);
  renderSmsHistory();
  showToast('Test SMS Simulated', `DEMO – NOT ACTUALLY SENT to ${ct.name}`, 'info');
});

/** Render Phone-Style SMS Preview */
function renderSmsPhonePreview(latestEntry = smsHistory[0] || null) {
  if (!dom.smsPhoneScreen) return;

  if (!latestEntry) {
    dom.smsPhoneScreen.innerHTML = `
      <div class="phone-empty">
        <span>💬</span>
        <p>Click <strong>"Send Test SMS (Demo)"</strong> to preview a simulated medication alert here.</p>
      </div>`;
    return;
  }

  dom.phoneRecipientLabel.textContent = `To: ${latestEntry.caretakerName} (${latestEntry.caretakerPhone})`;

  dom.smsPhoneScreen.innerHTML = `
    <div class="sms-bubble">
      <div class="sms-bubble-demo-tag">${escHtml(latestEntry.label)}</div>
      <div><strong>MedCare Medication Alert</strong></div>
      <div style="margin-top:6px;">
        <strong>Resident:</strong> ${escHtml(latestEntry.residentName)} (Room ${escHtml(latestEntry.residentRoom)})<br/>
        <strong>Medicine:</strong> ${escHtml(latestEntry.medName)}<br/>
        <strong>Dosage:</strong> ${escHtml(latestEntry.dosage)}<br/>
        <strong>Scheduled Time:</strong> ${formatTime(latestEntry.scheduledTime)}
      </div>
      <div class="sms-bubble-meta">
        <span>To: ${escHtml(latestEntry.caretakerName)} (${escHtml(latestEntry.caretakerPhone)})</span>
        <span>${formatDateTime(new Date(latestEntry.timestamp))}</span>
      </div>
    </div>`;
}

/** Render SMS Notification History Table */
function renderSmsHistory() {
  if (!dom.smsHistoryBody) return;

  if (smsHistory.length === 0) {
    dom.smsHistoryBody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center;padding:32px;color:var(--text-muted);">
          <span style="font-size:2rem;display:block;margin-bottom:8px;">📨</span>
          No simulated SMS notifications sent yet.
        </td>
      </tr>`;
    return;
  }

  dom.smsHistoryBody.innerHTML = smsHistory.map(item => `
    <tr>
      <td>
        <strong>${escHtml(item.residentName)}</strong>
        ${item.residentRoom !== '—' ? `<br/><span style="font-size:0.73rem;color:var(--text-muted);">🚪 Room ${escHtml(item.residentRoom)}</span>` : ''}
      </td>
      <td>
        <strong>${escHtml(item.medName)}</strong>
        <br/><span style="font-size:0.73rem;color:var(--text-muted);">${escHtml(item.dosage)} · ${formatTime(item.scheduledTime)}</span>
      </td>
      <td>
        <strong>${escHtml(item.caretakerName)}</strong>
        <br/><span style="font-size:0.73rem;color:var(--accent);">📱 ${escHtml(item.caretakerPhone)}</span>
      </td>
      <td><span class="demo-badge">${escHtml(item.label)}</span></td>
      <td style="color:var(--text-secondary);font-size:0.83rem;">${formatDateTime(new Date(item.timestamp))}</td>
    </tr>`).join('');
}

/** Clear SMS History */
dom.clearSmsHistoryBtn.addEventListener('click', () => {
  if (smsHistory.length === 0) {
    showToast('Nothing to Clear', 'SMS history is already empty.', 'info');
    return;
  }
  openModal(
    'Clear SMS History',
    '<p>Clear all simulated SMS notification history?</p>',
    () => {
      smsHistory = [];
      saveToStorage(STORAGE_KEYS.SMS_HISTORY, smsHistory);
      renderSmsHistory();
      renderSmsPhonePreview(null);
      showToast('SMS History Cleared', 'All simulated SMS records removed.', 'info');
    },
    '🗑 Clear All',
    'btn-danger'
  );
});

/** Master render helper for the SMS Demo tab */
function renderSmsSection() {
  renderResidentCheckboxes(dom.caretakerResidentsList);
  renderCaretakerContacts();
  populateSmsSelectors();
  renderSmsPhonePreview();
  renderSmsHistory();
}

// ═══════════════════════════════════════════════════════════════════════════════
//  BACKWARDS COMPATIBILITY
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Ensure old medicines (without residentId) work gracefully.
 * They will display as "Unassigned" and still function normally.
 */
function migrateOldMedicines() {
  let changed = false;
  const today = todayStr();
  medicines.forEach(med => {
    if (!('residentId' in med)) {
      med.residentId   = null;
      med.residentName = 'Unassigned';
      med.residentRoom = '—';
      changed = true;
    }
    if (!med.scheduledDate) {
      med.scheduledDate = today;
      changed = true;
    }
    if (med.status === 'pending') {
      med.status = 'upcoming';
      changed = true;
    }
  });
  if (changed) saveToStorage(STORAGE_KEYS.MEDICINES, medicines);
}

// ═══════════════════════════════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════════════════════════════

function init() {
  // Load from storage
  medicines       = loadFromStorage(STORAGE_KEYS.MEDICINES, []);
  history         = loadFromStorage(STORAGE_KEYS.HISTORY, []);
  residents       = loadFromStorage(STORAGE_KEYS.RESIDENTS, []);
  caretakers      = loadFromStorage(STORAGE_KEYS.CARETAKERS, []);
  smsHistory      = loadFromStorage(STORAGE_KEYS.SMS_HISTORY, []);
  triggeredAlarms = loadFromStorage(STORAGE_KEYS.TRIGGERED_ALARMS, []);
  isAlarmMuted    = loadFromStorage(STORAGE_KEYS.ALARM_MUTED, false);

  // Migrate old medicines to new schema
  migrateOldMedicines();

  // Daily reset
  checkDailyReset();

  // Populate dropdowns
  populateResidentDropdown();
  populateCaretakerResidentFilter();
  updateMuteButtonsUI();

  // Clock
  updateClock();
  clockInterval = setInterval(updateClock, 1000);

  // Sync time-based statuses & render everything
  syncMedicationStatuses({ triggerAlarmOnDue: true });
  renderHistory();
  renderResidentList();
  renderResidentOverview();
  renderSmsSection();

  // Automatic status & alarm check every 5 seconds while page is open
  statusSyncTimer = setInterval(() => {
    syncMedicationStatuses({ triggerAlarmOnDue: true });
  }, 5000);

  // Re-sync when tab becomes visible or window regains focus
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      checkDailyReset();
      syncMedicationStatuses({ triggerAlarmOnDue: true });
    }
  });
  window.addEventListener('focus', () => {
    checkDailyReset();
    syncMedicationStatuses({ triggerAlarmOnDue: true });
  });

  requestNotificationPermission();

  // Welcome toast
  const isFirst = !localStorage.getItem('medcare_welcomed');
  if (isFirst) {
    localStorage.setItem('medcare_welcomed', '1');
    setTimeout(() => {
      showToast('Welcome to MedCare! 👋', 'Start by adding residents, then assign medicines.', 'info', 5000);
    }, 800);
  }
}

// ── GLOBAL FUNCTION EXPOSURE (for inline onclick attributes) ──
window.markMedicineTaken       = markMedicineTaken;
window.updateMedStatus         = updateMedStatus;
window.deleteMedicine          = deleteMedicine;
window.deleteResident          = deleteResident;
window.openEditResidentModal   = openEditResidentModal;
window.openEditCaretakerModal  = openEditCaretakerModal;
window.deleteCaretaker         = deleteCaretaker;

// Start the app
document.addEventListener('DOMContentLoaded', init);
