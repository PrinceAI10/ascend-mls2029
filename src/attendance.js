// One attendance day per authenticated homepage visit, using Ghana/UTC dates.
// Daily CBT has its own independent completion and XP record.
export const visitDay = (date = new Date()) => date.toISOString().slice(0,10);
const validDay = d => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d+"T00:00:00Z"));
const previous = d => visitDay(new Date(Date.parse(d+"T00:00:00Z") - 86400000));
const num = n => Math.max(0,Math.floor(Number(n)||0));
const newest = (days, through) => Object.keys(days||{}).filter(d=>days[d]===true&&validDay(d)&&d<=through).sort().pop()||null;
export function countAttendance(days, frozen, anchor, through, floor) {
  if (!through || !validDay(through)) return 0;
  let count=0, d=through;
  for(let i=0;i<37000 && (!floor||d>=floor);i++,d=previous(d)) {
    if(anchor?.day===d && anchor.count>0) {count+=num(anchor.count);break;}
    if(days?.[d]===true) count++;
    else if(frozen?.[d]!==true) break;
  }
  return count;
}
export function recordAttendance(p, day=visitDay()) {
  if (!validDay(day)) return p;
  const days={...(p.visitDays||{})};
  const floor=p.visitFloor||null;
  if (days[day]===true && p.visitStreakV3 && (!floor||day>=floor)) return p;
  const legacyDate=[newest(p.dailyDone,day),validDay(p.lastActive)&&p.lastActive<=day?p.lastActive:null].filter(Boolean).sort().pop();
  const anchor=p.visitStreakV3 ? (p.visitAnchor||null) : legacyDate&&num(p.streak)>0 ? {day:legacyDate,count:num(p.streak)}:null;
  const prior=[newest(days,day),anchor?.day].filter(d=>d&&(!floor||d>=floor)).sort().pop();
  const frozen={...(p.frozenDays||{})};
  let bank=Math.min(2,p.streakFreezes==null?1:num(p.streakFreezes));
  const oldCount=prior?countAttendance(days,frozen,anchor,prior,floor):0;
  days[day]=true;
  const newestDay=newest(days,day);
  if (prior && newestDay>prior && previous(previous(newestDay))===prior && frozen[previous(newestDay)]!==true && bank>0) {
    frozen[previous(newestDay)]=true;bank--;
  }
  const through=[newestDay,anchor?.day].filter(d=>d&&(!floor||d>=floor)).sort().pop();
  const count=countAttendance(days,frozen,anchor,through,floor);
  if(newestDay && (!prior||newestDay>prior) && count>=7 && Math.floor(count/7)>Math.floor(oldCount/7)) bank=Math.min(2,bank+1);
  return {...p,visitStreakV3:true,visitDays:days,visitAnchor:anchor,visitFloor:floor,
    streak:count,bestStreak:Math.max(num(p.bestStreak),num(p.streak),count),lastActive:through||day,frozenDays:frozen,streakFreezes:bank};
}
