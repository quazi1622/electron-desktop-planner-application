const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const FY_MONTHS = [
  {y:2026,m:6},{y:2026,m:7},{y:2026,m:8},{y:2026,m:9},{y:2026,m:10},{y:2026,m:11},
  {y:2027,m:0},{y:2027,m:1},{y:2027,m:2},{y:2027,m:3},{y:2027,m:4},{y:2027,m:5},{y:2027,m:6}
];

let holidays = {};
let cards = {};
let currentIdx = 0;
let selectedDate = '';
let saveTimer = null;
const today = new Date();

function dateKey(y,m,d){ return `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`; }
function isToday(y,m,d){ return today.getFullYear()===y && today.getMonth()===m && today.getDate()===d; }
function escapeHtml(value){
  return String(value || '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }[char]));
}
function formatDateLabel(key){
  if(!key) return 'Select a date';
  const [y,m,d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function renderMonthNav(){
  const nav = document.getElementById('monthNav');
  nav.innerHTML = FY_MONTHS.map((mo,i)=>`
    <button class="month-btn${i===currentIdx?' active':''}" data-month-index="${i}">${MONTHS[mo.m].slice(0,3)} ${String(mo.y).slice(2)}</button>
  `).join('');
}

function renderCalendar(){
  const {y,m} = FY_MONTHS[currentIdx];
  const container = document.getElementById('calContainer');
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m+1, 0).getDate();

  let html = `<div class="cal-month-label">${MONTHS[m]} ${y}</div>`;
  html += `<div class="cal-grid-header">${DAYS.map(d=>`<div class="cal-day-label">${d}</div>`).join('')}</div>`;
  html += `<div class="cal-grid">`;

  for(let i=0;i<firstDay;i++) html += `<div class="cal-cell empty"></div>`;

  for(let d=1;d<=daysInMonth;d++){
    const dow = new Date(y,m,d).getDay();
    const key = dateKey(y,m,d);
    const isHol = holidays[key];
    const dayCards = cards[key] || [];
    const isTod = isToday(y,m,d);
    const isSun = dow===0;
    let cls = 'cal-cell';
    if(isHol) cls += ' holiday';
    if(dayCards.length) cls += ' has-cards';
    if(isTod) cls += ' today';
    if(isSun) cls += ' sunday';
    if(selectedDate === key) cls += ' selected';

    const holLabel = isHol ? `<div class="cell-holiday-label">${escapeHtml(isHol)}</div>` : '';
    const cardLabels = dayCards.length
      ? `<div class="day-card-stack">${dayCards.slice(0, 2).map(card => `<span class="day-card-chip">${escapeHtml(card.text)}</span>`).join('')}${dayCards.length > 2 ? `<span class="day-card-chip">+${dayCards.length - 2} more</span>` : ''}</div>`
      : '';
    html += `<div class="${cls}" data-date="${key}">
      <div class="cell-date">${d}</div>
      <div class="cell-dow">${DAYS[dow]}</div>
      ${holLabel}
      ${cardLabels}
      <button class="cell-add-card" type="button" data-date="${key}" aria-label="Add card to ${key}">+</button>
    </div>`;
  }

  const totalCells = firstDay + daysInMonth;
  const remainder = totalCells % 7;
  if(remainder > 0){ for(let i=0;i<7-remainder;i++) html += `<div class="cal-cell empty"></div>`; }

  html += `</div>`;
  container.innerHTML = html;
}

function goToMonth(i){ currentIdx = i; renderMonthNav(); renderCalendar(); }
function prevMonth(){ if(currentIdx>0){ currentIdx--; renderMonthNav(); renderCalendar(); } }
function nextMonth(){ if(currentIdx<FY_MONTHS.length - 1){ currentIdx++; renderMonthNav(); renderCalendar(); } }
window.prevMonth = prevMonth;
window.nextMonth = nextMonth;

function parseICS(text){
  const parsed = {};
  const events = text.split('BEGIN:VEVENT');
  events.shift();
  for(const ev of events){
    const dtstart = ev.match(/DTSTART[;:][^\r\n]*/);
    const summary = ev.match(/SUMMARY:([^\r\n]*)/);
    if(!dtstart || !summary) continue;
    const raw = dtstart[0].replace(/DTSTART[^:]*:/,'').replace(/\r?\n[ \t]/g,'').trim();
    const name = summary[1].trim();
    let key;
    if(raw.length>=8){
      const ys=raw.slice(0,4), ms=raw.slice(4,6), ds=raw.slice(6,8);
      key = `${ys}-${ms}-${ds}`;
    }
    if(key) parsed[key] = parsed[key] ? `${parsed[key]} / ${name}` : name;
  }
  return parsed;
}

function normalizeCards(data){
  const normalized = {};
  const incoming = data && typeof data.cards === 'object' && data.cards ? data.cards : {};
  Object.entries(incoming).forEach(([key, value]) => {
    if(!/^\d{4}-\d{2}-\d{2}$/.test(key) || !Array.isArray(value)) return;
    normalized[key] = value
      .filter(card => card && typeof card.text === 'string' && card.text.trim())
      .map(card => ({
        id: card.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        text: card.text.trim(),
        createdAt: card.createdAt || new Date().toISOString()
      }));
  });
  return normalized;
}

async function saveCards(reason = 'Saved'){
  const status = document.getElementById('saveStatus');
  if(!window.calendarStore){
    localStorage.setItem('calendar-cards', JSON.stringify({ version: 1, cards }));
    status.textContent = `${reason} in browser storage`;
    return;
  }
  await window.calendarStore.saveData({ version: 1, cards });
  status.textContent = `${reason} to calendar-cards.json`;
}

function scheduleSave(reason){
  window.clearTimeout(saveTimer);
  document.getElementById('saveStatus').textContent = 'Saving...';
  saveTimer = window.setTimeout(() => {
    saveCards(reason).catch(() => {
      document.getElementById('saveStatus').textContent = 'Could not save JSON';
    });
  }, 250);
}

function selectDate(key){
  selectedDate = key;
  document.getElementById('selectedDateTitle').textContent = formatDateLabel(key);
  document.getElementById('cardText').disabled = false;
  document.getElementById('saveCardBtn').disabled = false;
  document.getElementById('cardText').focus();
  renderSavedCards();
  renderCalendar();
}

function renderSavedCards(){
  const list = document.getElementById('savedCards');
  if(!selectedDate){
    list.innerHTML = '';
    return;
  }
  const items = cards[selectedDate] || [];
  if(!items.length){
    list.innerHTML = '<div class="panel-subtitle">No cards saved for this date yet.</div>';
    return;
  }
  list.innerHTML = items.map(card => `
    <article class="saved-card">
      <p>${escapeHtml(card.text)}</p>
      <div class="saved-card-actions">
        <button class="danger-btn" type="button" data-delete-card="${card.id}">Delete</button>
      </div>
    </article>
  `).join('');
}

function addCard(text){
  if(!selectedDate || !text.trim()) return;
  const entry = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text: text.trim(),
    createdAt: new Date().toISOString()
  };
  cards[selectedDate] = [...(cards[selectedDate] || []), entry];
  document.getElementById('cardText').value = '';
  renderSavedCards();
  renderCalendar();
  scheduleSave('Saved card');
}

function deleteCard(id){
  if(!selectedDate) return;
  cards[selectedDate] = (cards[selectedDate] || []).filter(card => card.id !== id);
  if(cards[selectedDate].length === 0) delete cards[selectedDate];
  renderSavedCards();
  renderCalendar();
  scheduleSave('Updated cards');
}

document.getElementById('icsInput').addEventListener('change', function(e){
  const file = e.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = function(ev){
    holidays = parseICS(ev.target.result);
    const count = Object.keys(holidays).length;
    document.getElementById('icsStatus').textContent = `Loaded ${count} event${count!==1?'s':''} from ${file.name}`;
    renderCalendar();
  };
  reader.readAsText(file);
});

document.getElementById('monthNav').addEventListener('click', function(e){
  const button = e.target.closest('[data-month-index]');
  if(!button) return;
  goToMonth(Number(button.dataset.monthIndex));
});

document.getElementById('calContainer').addEventListener('click', function(e){
  const date = e.target.closest('[data-date]')?.dataset.date || e.target.closest('.cal-cell[data-date]')?.dataset.date;
  if(date) selectDate(date);
});

document.getElementById('cardForm').addEventListener('submit', function(e){
  e.preventDefault();
  addCard(document.getElementById('cardText').value);
});

document.getElementById('savedCards').addEventListener('click', function(e){
  const button = e.target.closest('[data-delete-card]');
  if(button) deleteCard(button.dataset.deleteCard);
});

document.getElementById('showJsonBtn').addEventListener('click', async function(){
  if(window.calendarStore) await window.calendarStore.showDataFile();
});

async function boot(){
  if(window.calendarStore){
    const paths = await window.calendarStore.getPaths();
    document.getElementById('storageLine').textContent = `Saving to ${paths.dataPath}`;
    const [data, icsText] = await Promise.all([
      window.calendarStore.loadData(),
      window.calendarStore.loadIcs()
    ]);
    cards = normalizeCards(data);
    if(icsText){
      holidays = parseICS(icsText);
      const count = Object.keys(holidays).length;
      document.getElementById('icsStatus').textContent = `Auto-loaded ${count} event date${count !== 1 ? 's' : ''} from ICS`;
    }
    document.getElementById('saveStatus').textContent = 'Loaded calendar-cards.json';
  } else {
    cards = normalizeCards(JSON.parse(localStorage.getItem('calendar-cards') || '{"cards":{}}'));
    document.getElementById('storageLine').textContent = 'Electron storage is unavailable; using browser storage.';
    document.getElementById('saveStatus').textContent = 'Loaded browser storage';
  }

  const todayFY = FY_MONTHS.findIndex(mo=>mo.y===today.getFullYear()&&mo.m===today.getMonth());
  if(todayFY>=0) currentIdx=todayFY;
  renderMonthNav();
  renderCalendar();
}

boot().catch(error => {
  document.getElementById('saveStatus').textContent = `Startup error: ${error.message}`;
  renderMonthNav();
  renderCalendar();
});
