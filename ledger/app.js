const $ = id=>document.getElementById(id);
const text=(id,s)=>{$(id).textContent=s;};
const money=c=>'LKR '+(c/100).toLocaleString('en-LK',{minimumFractionDigits:2,maximumFractionDigits:2});
const localDay=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
let state=fresh(), editing=null, unlockedPin, brokenRaw, undoTimer, removed=null;
function notice(message){text('status',message);}
function guard(){check(unlockedPin===localStorage.getItem(pinKey),'Please unlock the ledger.');}
function refresh(){
  try {guard(); state=readLedger();}
  catch(e){
    if(unlockedPin!==localStorage.getItem(pinKey)){lock();return;}
    brokenRaw=localStorage.getItem(ledgerKey); state=fresh(); $('dashboard').hidden=true; $('recovery').hidden=false;
    try{localStorage.setItem(ledgerKey+'-damaged',brokenRaw);text('damage','The ledger could not be read. A copy was kept on this device.');}
    catch{text('damage','The ledger could not be read. Download the damaged copy before starting fresh.');}
    return;
  }
  brokenRaw=undefined; $('recovery').hidden=true; $('dashboard').hidden=false; render();
}
async function change(fn){
  try{await exclusive(()=>{guard();const latest=readLedger();fn(latest);localStorage.setItem(ledgerKey,JSON.stringify(validate(latest)));});refresh();return true;}
  catch(e){refresh();notice(e.message);return false;}
}
function download(blob,name){
  if (window.LedgerAndroid) {
    const reader = new FileReader();
    reader.onload = () => window.LedgerAndroid.save(name, blob.type || 'text/plain', reader.result.split(',')[1]);
    reader.onerror = () => notice('Could not read the export.');
    reader.readAsDataURL(blob);
    return;
  }
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function clearUndo(){clearTimeout(undoTimer);removed=null;$('undoBar').hidden=true;}
function clearEdit(){editing=null;$('entry').reset();$('entryDate').value=$('day').value;text('submitEntry','Add entry');$('cancel').hidden=true;fields();}
async function removeRow(row){
  if(await change(d=>d.entries.splice(sameRow(d,row),1))){
    clearUndo();removed=row;$('undoBar').hidden=false;text('undoText','Removed '+row.description+'.');undoTimer=setTimeout(clearUndo,8000);
    if(editing?.id===row.id)clearEdit();
  }
}
$('undo').onclick=async()=>{const row=removed;if(row && await change(d=>{check(!d.entries.some(r=>r.id===row.id),'Entry already exists.');d.entries.push(row);}))clearUndo();};
function editRow(r){
  editing=r;$('type').value=r.hours!=null?'JCB':r.type;$('entryDate').value=r.date;$('description').value=r.description;$('amount').value=r.rate/100;
  $('days').value=r.days;$('hours').value=r.hours??'';fillExtras(r);fields();text('submitEntry','Save changes');$('cancel').hidden=false;$('amount').focus();
}
$('cancel').onclick=clearEdit;
$('backup').onclick=async()=>{
  const stamp=new Date().toISOString();
  await change(d=>{d.lastBackup=stamp;download(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),'SH-Backup-'+localDay()+'.json');});
};
async function replaceLedger(next,expected){
  await exclusive(()=>{guard();check(localStorage.getItem(ledgerKey)===expected,'Ledger changed in another tab. Review it and try again.');
    if(brokenRaw!==undefined && localStorage.getItem(ledgerKey+'-damaged')!==brokenRaw)localStorage.setItem(ledgerKey+'-damaged',brokenRaw);
    localStorage.setItem(ledgerKey,JSON.stringify(validate(next)));});
  clearUndo();clearEdit();refresh();
}
$('restoreFile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const next=unpack(await f.text());guard();const before=localStorage.getItem(ledgerKey);
    if(confirm('Replace the current ledger with '+next.entries.length+' entries from this backup?'))await replaceLedger(next,before);}
  catch(err){notice(err.message);}
};
$('fresh').onclick=async()=>{try{if(confirm('Start with an empty ledger? The damaged copy will be retained.'))await replaceLedger(fresh(),brokenRaw);}catch(e){notice(e.message);}};
$('raw').onclick=()=>download(new Blob([brokenRaw]),'SH-damaged-ledger.txt');
function lock(){
  notice('');
  unlockedPin=undefined;clearUndo();editing=null;$('entry').reset();$('pinChange').reset();$('pinForm').reset();$('shell').hidden=true;$('gate').hidden=false;
  const setup=!localStorage.getItem(pinKey);text('gateTitle',setup?'Create your PIN':'Unlock your ledger');
  $('repeatBox').hidden=!setup;$('repeat').required=setup;text('pinError','');$('pin').focus();
}
$('pinForm').onsubmit=async e=>{
  e.preventDefault();const pin=$('pin').value,previous=localStorage.getItem(pinKey);
  try{check(/^\d{4,6}$/.test(pin),'Enter 4?6 digits.');
    let next=previous;
    if(previous){const p=JSON.parse(previous);check(await pinHash(pin,p.salt)===p.hash,'Incorrect PIN.');}
    else{check(pin===$('repeat').value,'The PINs do not match.');const salt=crypto.randomUUID();next=JSON.stringify({salt,hash:await pinHash(pin,salt)});}
    await exclusive(()=>{check(localStorage.getItem(pinKey)===previous,'PIN changed. Try again.');if(!previous)localStorage.setItem(pinKey,next);});
    unlockedPin=next;$('pinForm').reset();$('gate').hidden=true;$('shell').hidden=false;clearEdit();refresh();
  }catch(err){text('pinError',err.message);}
};
$('lock').onclick=lock;
$('pinChange').onsubmit=async e=>{
  e.preventDefault();try{guard();const previous=unlockedPin,p=JSON.parse(previous),next=$('newPin').value;
    check(await pinHash($('oldPin').value,p.salt)===p.hash,'Incorrect current PIN.');check(/^\d{4,6}$/.test(next) && next===$('againPin').value,'New PINs must match and contain 4?6 digits.');
    const salt=crypto.randomUUID(),record=JSON.stringify({salt,hash:await pinHash(next,salt)});
    await exclusive(()=>{check(localStorage.getItem(pinKey)===previous,'PIN changed.');localStorage.setItem(pinKey,record);});$('pinChange').reset();lock();
  }catch(err){notice(err.message);}
};
addEventListener('storage',e=>{if(e.key===null||e.key===pinKey)lock();else if(e.key===ledgerKey && unlockedPin!==undefined)refresh();});
const workerOf=r=>r.worker||r.description;
function options(id,names,addLabel){
  const el=$(id),old=el.value;
  el.replaceChildren(...names.map(n=>new Option(n,n)),new Option(addLabel,''));
  if(names.includes(old))el.value=old;
}
function fields(){
  const type=$('type').value,salary=type==='Salary',hourly=type==='JCB',expense=type==='Expense';
  for(const [id,show] of Object.entries({workerBox:salary,newWorkerBox:salary&&!$('worker').value,categoryBox:expense,newCategoryBox:expense&&!$('category').value,hoursBox:hourly,daysBox:salary,jcbBox:hourly})){
    $(id).hidden=!show;
    for(const el of $(id).querySelectorAll('input,select'))el.disabled=!show;
  }
  for(const id of ['hours','days','newWorker','newCategory'])$(id).required=!$(id).disabled;
  text('rateLabel',hourly?'Hourly rate (LKR)':salary?'Daily rate (LKR)':'Amount (LKR)');
  text('preview',money(Math.round(Math.round(Number($('amount').value)*100)*(hourly?Number($('hours').value):salary?Number($('days').value):1))));
}
function fillExtras(r){
  $('customer').value=r.customer||'';$('machine').value=r.machine||'';$('site').value=r.site||'';$('payment').value=r.status||'Paid';
  $('worker').value=workerOf(r);$('category').value=r.category||'Other';$('newWorker').value=workerOf(r);$('newCategory').value=r.category||'Other';
}
$('entry').oninput=fields;
$('entry').onsubmit=async e=>{
  e.preventDefault();const kind=$('type').value,salary=kind==='Salary',jcb=kind==='JCB';
  const original=editing;
  const rate=Math.round(Number($('amount').value)*100),days=salary?Number($('days').value):1,hours=jcb?Number($('hours').value):null;
  const row={id:original?.id??crypto.randomUUID(),date:$('entryDate').value,type:jcb?'Income':kind,description:$('description').value.trim(),rate,days,hours,cents:Math.round(rate*(hours??days))};
  if(salary)row.worker=$('worker').value||$('newWorker').value.trim();
  if(kind==='Expense')row.category=$('category').value||$('newCategory').value.trim();
  if(jcb){for(const k of ['customer','machine','site'])row[k]=$(k).value.trim();row.status=$('payment').value;}
  $('submitEntry').disabled=true;
  try{if(await change(d=>{
    if(salary){check(labelOK(row.worker),'Enter a worker name.');if(!d.workers.includes(row.worker))d.workers.push(row.worker);}
    if(kind==='Expense'&&!d.categories.includes(row.category))d.categories.push(row.category);
    if(original)d.entries[sameRow(d,original)]=row;else d.entries.push(row);
  })){clearEdit();notice('Entry saved.');}}finally{$('submitEntry').disabled=false;}
};
function action(label,name,fn){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',label+' '+name);b.onclick=fn;return b;
}
function line(id,title,detail,...buttons){
  const box=document.createElement('div'),strong=document.createElement('strong'),p=document.createElement('small');
  box.className='row';strong.textContent=title;p.textContent=detail;box.append(strong,p,...buttons);$(id).append(box);
}
function selected(){
  const [start,end]=reportRange($('period').value,$('day').value,$('from').value,$('to').value);
  return state.entries.filter(r=>r.date>=start&&r.date<=end);
}
function render(){
  // Preserve in-progress choices when another tab refreshes the report.
  const lists=[['worker',state.workers,'Add new worker'],['category',state.categories,'Add new category']];
  for(const [id,names,label] of lists){
    const stamp=JSON.stringify(names);
    if($(id).dataset.list!==stamp){options(id,names,label);$(id).dataset.list=stamp;}
  }
  fields();
  const custom=$('period').value==='Custom';$('fromBox').hidden=$('toBox').hidden=!custom;
  for(const id of ['stats','list','pending','expenses','salaries'])$(id).replaceChildren();
  const last=state.lastBackup;
  text('backupInfo',(last?'Last backup requested '+new Date(last).toLocaleString():'No JSON backup yet.')+(!last||Date.now()-Date.parse(last)>7*86400000?' ? Back up your ledger.':''));
  let rows;
  try{rows=selected();text('rangeLabel',reportRange($('period').value,$('day').value,$('from').value,$('to').value).join(' ? '));}catch(e){text('rangeLabel',e.message);return;}
  const t=totals(rows);
  for(const [name,val] of Object.entries({'Cash balance':t.balance,'Received income':t.Income,Salary:t.Salary,Expenses:t.Expense,Pending:t.pending}))line('stats',name,money(val));
  const matches=rows.filter(r=>r.description.toLowerCase().includes($('search').value.trim().toLowerCase()));
  for(const r of matches.slice().sort((a,b)=>b.date.localeCompare(a.date))){
    const detail=r.hours!=null?[r.hours+' h ? '+money(r.rate),r.customer,r.machine,r.site,r.status||'Paid'].filter(Boolean).join(' ? '):r.type==='Salary'?workerOf(r)+' ? '+r.days+' day(s) ? '+money(r.rate):r.category||r.type;
    line('list',r.description,r.date+' ? '+detail+' ? '+money(r.cents),action('Edit',r.description,()=>editRow(r)),action('Remove',r.description,()=>removeRow(r)));
  }
  for(const r of rows.filter(r=>r.status==='Pending'))line('pending',r.customer||'Customer unspecified',r.date+' ? '+r.description+' ? '+money(r.cents),action('Mark paid',r.description,()=>change(d=>{d.entries[sameRow(d,r)].status='Paid';})));
  for(const [k,g] of groups(rows.filter(r=>r.type==='Salary'),r=>r.date.slice(0,7)+' ? '+workerOf(r)))line('salaries',k,money(totals(g).Salary));
  for(const [k,g] of groups(rows.filter(r=>r.type==='Expense'),r=>r.category||'Other'))line('expenses',k,money(totals(g).Expense));
  for(const id of ['list','pending','expenses','salaries'])if(!$(id).childElementCount)text(id,'No matching entries.');
}
$('export').onclick=()=>{try{guard();state=readLedger();download(createWorkbook($('scope').selectedIndex===1?state.entries:selected()),'SH-Accounts-'+localDay()+'.xlsx');notice('Excel download requested.');}catch(e){notice(e.message);}};
for(const id of ['period','day','from','to','search'])$(id).oninput=()=>{if(id==='day'&&!editing)$('entryDate').value=$('day').value;render();};
for(const id of ['day','from','to','entryDate'])$(id).value=localDay();
lock();


if (location.protocol === 'https:' && !window.LedgerAndroid || location.protocol === 'http:') {
  document.getElementById('company-site').hidden = false;
}
