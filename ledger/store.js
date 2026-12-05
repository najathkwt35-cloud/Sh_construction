const ledgerKey = 'sh-daily-ledger-v1';
const pinKey = ledgerKey + '-pin';
const defaults = ['Diesel','Repairs','Spare parts','Food','Transport','Other'];
const fresh = () => ({version:2,entries:[],workers:[],categories:[...defaults],lastBackup:null});
function check(ok, message) { if (!ok) throw new Error(message); }
function validDate(s) {
  return typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10) === s;
}
const labelOK = s => typeof s === 'string' && s.trim().length > 0 && s.length <= 100;
const unitsOK = (n,max) => Number.isFinite(n) && n > 0 && n <= max && Math.abs(n*100-Math.round(n*100)) < 0.000001;
function validate(data) {
  check(data && data.version === 2 && Array.isArray(data.entries),'Invalid ledger format.');
  for (const list of [data.workers,data.categories]) check(Array.isArray(list) && list.every(labelOK) && new Set(list).size === list.length,'Invalid names list.');
  check(data.lastBackup === null || (typeof data.lastBackup === 'string' && Number.isFinite(Date.parse(data.lastBackup))), 'Invalid backup date.');
  const ids = new Set();
  for (const r of data.entries) {
    check(r && labelOK(r.id) && !ids.has(r.id) && labelOK(r.description) && validDate(r.date),'Invalid or duplicate entry.');
    ids.add(r.id);
    check(['Income','Salary','Expense'].includes(r.type) && Number.isSafeInteger(r.rate) && r.rate>0 && r.rate<=99999999900,'Invalid entry type or rate.');
    check(unitsOK(r.days,1) && (r.type==='Salary' || r.days===1) && (r.hours==null || (r.type==='Income' && unitsOK(r.hours,24))),'Invalid hours or days.');
    check(Number.isSafeInteger(r.cents) && r.cents>0 && r.cents===Math.round(r.rate*(r.hours??r.days)),'Invalid entry amount.');
    for(const k of ['customer','machine','site']) check(r[k]==null || (typeof r[k]==='string' && r[k].length<=100),'Invalid JCB details.');
    check(r.status==null || (r.hours!=null && ['Paid','Pending'].includes(r.status)), 'Invalid payment status.');
    check(r.worker==null || labelOK(r.worker),'Invalid worker.');
    check(r.category==null || labelOK(r.category),'Invalid category.');
  }
  return data;
}
function unpack(raw) {
  if(raw===null) return fresh();
  const parsed=JSON.parse(raw);
  if(!Array.isArray(parsed)) return validate(parsed);
  const d=fresh(); d.entries=parsed;
  validate(d);
  d.workers=[...new Set(parsed.filter(r=>r.type==='Salary').map(r=>r.description))];
  return d;
}
const readLedger=()=>unpack(localStorage.getItem(ledgerKey));
let nativeWrites = Promise.resolve();
async function exclusive(action) {
  if (!navigator.locks && (window.LedgerAndroid || location.protocol === 'sh-accounts:')) {
    const write = nativeWrites.then(action);
    nativeWrites = write.catch(() => {});
    return write;
  }
  check(navigator.locks,'This browser needs Web Locks for safe writes. Open the app in a current Chrome or Edge browser.');
  return navigator.locks.request(ledgerKey,action);
}
function sameRow(d,original) {
  const index=d.entries.findIndex(r=>r.id===original.id);
  check(index>=0 && JSON.stringify(d.entries[index])===JSON.stringify(original),'This entry changed in another tab. Reopen it before editing.');
  return index;
}
async function pinHash(pin,salt) {
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
  const bytes=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:120000,hash:'SHA-256'},key,256);
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}

