const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const babel=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/lib/transform/babelBundle.js');
const source=fs.readFileSync(new URL('file://'+__dirname+'/../src/App.js'),'utf8');
const original=fs.readFileSync(new URL('file://'+__dirname+'/../../usability-final/src/App.js'),'utf8');
babel.babelTransform(source,'App.js',false,[],[]);
const ast=babel.babelParse(source,'App.js',true);
function find(node,name) {
 if(!node||typeof node!=='object')return;
 if((node.type==='FunctionDeclaration'||node.type==='VariableDeclarator')&&node.id?.name===name)return node;
 for(const key of Object.keys(node)){const v=node[key];if(Array.isArray(v)){for(const i of v){const x=find(i,name);if(x)return x}}else if(v&&typeof v==='object'){const x=find(v,name);if(x)return x}}
}
const get=(tree,name)=>{const v=find(tree,name);assert(v,name);return source.slice(v.start,v.end)};
const fn=get(ast,'dailyCourseFor');
const courses=[{id:'empty'},{id:'b'},{id:'c'}];let index=0;
const context={visibleCoursesFor:()=>courses,CONTENT:{'b:0':{mcqs:[1]},'c:0':{mcqs:[2]}},rotationDayIndex:()=>index,Date};
const select=vm.runInNewContext('('+fn+')',context);
assert.equal(select({}).id,'b');index=1;assert.equal(select({}).id,'b');index=2;assert.equal(select({}).id,'c');assert.equal(select({},1).id,'b');
context.CONTENT={};index=0;assert.equal(select({}).id,'empty');
const record=find(ast,'recordDaily');
const fn2=source.slice(record.init.start,record.init.end);
let writes=[],mark=0;
const current={dailyDone:{'2026-12-22':true},streak:5,lastActive:'2026-12-22',frozenDays:{},streakFreezes:1};
const recordContext={progressRef:{current},todayKey:()=>'2026-12-23',shift:n=>'2026-12-'+(23+n),
countConsecutiveStreak:()=>1,getStreakMultiplier:()=>({multiplier:1}),persist:(p,e)=>{writes.push(e);recordContext.progressRef.current=p;return e.amount},
currentAccountId:()=>'test',db:{markDuoDayDone:async()=>{mark++}},sessionStorage:{setItem(){}},Date};
const submit=vm.runInNewContext('('+fn2+')',recordContext);
submit(5,5,{dateKey:'2026-12-22'});assert.equal(writes.length,0);
submit(6,5,{dateKey:'2026-12-23'});assert.equal(writes.length,0);
submit(5,5,{dateKey:'2026-12-23'});assert.equal(writes.length,1);assert.equal(writes[0].id,'daily:2026-12-23');assert.equal(writes[0].amount,20);assert.equal(recordContext.progressRef.current.streak,5);
submit(5,5,{dateKey:'2026-12-23'});assert.equal(writes.length,1);assert.equal(mark,0);
const a=babel.babelParse(original,'App.js',true);
for(const k of ['COURSES_L100_S1','COURSES_L100_S2','COURSES_L200_S1','TOPICS','callClaude','AuthScreen','AccountPasswordPanel']){
 const x=find(a,k),y=find(ast,k);assert(x&&y,k);assert.equal(original.slice(x.start,x.end),source.slice(y.start,y.end),k);
}
assert(source.includes('!completeAnswers(answers)'));
assert(source.includes('saved.signature === questionSignature'));
console.log('PASS: App.js transformation; empty-course fallback; unchanged populated rotation; invalid/duplicate daily submission guards; once-per-day daily XP independent from attendance; course/topic/auth/API preservation.');
