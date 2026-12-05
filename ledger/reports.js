function totals(rows){
  const t={Income:0,Salary:0,Expense:0,pending:0};
  for(const r of rows){
    if(r.status==='Pending')t.pending+=r.cents;
    else t[r.type]+=r.cents;
  }
  t.balance=t.Income-t.Salary-t.Expense;
  return t;
}
function groups(rows,key){
  const result=new Map();
  for(const row of rows){const k=key(row);if(!result.has(k))result.set(k,[]);result.get(k).push(row);}
  return [...result].sort(([a],[b])=>a.localeCompare(b));
}
function reportRange(mode,date,from,to){
  if(mode==='Custom'){check(validDate(from)&&validDate(to)&&from<=to,'Select a valid start and end date.');return [from,to];}
  check(validDate(date),'Select a valid reference date.');
  const start=new Date(date+'T12:00:00Z'),end=new Date(start);
  if(mode==='Week'){start.setUTCDate(start.getUTCDate()-(start.getUTCDay()+6)%7);end.setTime(+start);end.setUTCDate(start.getUTCDate()+6);}
  if(mode==='Month'){start.setUTCDate(1);end.setUTCMonth(end.getUTCMonth()+1,0);}
  return [start,end].map(d=>d.toISOString().slice(0,10));
}
