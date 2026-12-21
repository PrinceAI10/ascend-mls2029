// Static fixture/JSX smoke test. No Supabase access, no student data.
const fs = require("fs"), vm = require("vm"), assert = require("assert"), path = require("path");
const babel = require(process.env.ASCEND_BABEL || "/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/lib/transform/babelBundle.js");
const src = fs.readFileSync(path.join(__dirname,"../src/App.js"),"utf8");
const ast = babel.babelParse(src,"App.js",true);
const names = new Set(["CSS","Ic","I","Ring","SemesterExamCountdown","ASCEND_EXAM_START","ASCEND_EXAM_COUNTDOWN_END","StudyMeter","StudySearch","StudyFilters","StudyCourseCard","StudyCourseResult","studyCourseStats","HomeView","CoursesView","CourseView"]);
const selected = ast.program.body.filter(n => n.id && names.has(n.id.name) || n.declarations?.some(d=>names.has(d.id.name))).map(n=>src.slice(n.start,n.end)).join("\n");
const code = babel.babelTransform(selected,"views.jsx",false,[],[]).code;
const jsx = (type, props, key) => ({type,props:props||{},key});
const courses=[{id:"ana",name:"Human Anatomy",code:"SMS 186",level:100,semester:2},{id:"lab",name:"Lab Safety and Instrumentation",code:"MLS 152",level:100,semester:2},{id:"pat",name:"General Pathology",code:"SMS 291",level:200,semester:1}];
const TOPICS={ana:["Histology","Skeletal system","Muscle Physiology"],lab:["Microscopy","Laboratory safety"],pat:["Cell injury"]};
const CONTENT={"ana:0":{title:"Histology",mcqs:Array(20).fill({})},"ana:1":{title:"Skeletal system",mcqs:Array(30).fill({})},"lab:0":{title:"Microscopy",mcqs:Array(10).fill({})},"pat:0":{title:"Cell injury",mcqs:Array(12).fill({})}};
let states=[],cursor=0,calls=[];
const stub=(name)=>()=>jsx("div",{className:"card",children:name});
const ctx=vm.createContext({
  require:()=>({jsx,jsxs:jsx,Fragment:"fragment"}),
  TOPICS,courseById:id=>courses.find(c=>c.id===id),contentFor:(cid,idx)=>CONTENT[cid+":"+idx]||null,
  visibleCoursesFor:p=>courses.filter(c=>c.level===p.level&&c.semester===p.semester),effectiveLevelSemester:(level,semester)=>({level,semester}),
  rotationDayIndex:()=>0,DAILY:[{courseId:"ana"}],todayKey:()=>"2026-12-21",rankOf:()=>({name:"Scholar",min:0,next:{min:1000}}),
  useState:v=>{const i=cursor++;return [i<states.length?states[i]:typeof v==="function"?v():v,()=>{}]},useEffect:()=>{},
  localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},window:{confirm:()=>true},
  motivationForToday:()=>({q:"Small steps matter.",a:"ASCEND"}),AnimatedCounter:({value})=>String(value),
  ReviewDueCard:stub("Flashcards due for review"),WeakTopicCard:stub("Needs attention"),
  DuoStreakCard:stub("Duo streak"),WeeklyRecapCard:stub("Weekly recap"),CommunityPulseCard:stub("Community"),HallOfFameStrip:stub("Hall of Fame"),
  StudyCalendar:stub("Study calendar"),AccountPasswordPanel:stub("Password settings"),NextExamCard:stub("Next exam"),nextUpcomingExam:()=>null,
  PRACTICAL_COURSE_IDS:new Set(["lab"]),vitroSummaryFor:()=>({passed:1,total:2,attempts:1})
});
vm.runInContext(code+"\nthis.ui={CSS,HomeView,CoursesView,CourseView,studyCourseStats};",ctx);
const {ui}=ctx;
const app={progress:{name:"Test Student",level:100,semester:2,xp:432,streak:3,completed:{"ana:0":true,"ana:ai-generated":true,"ana:2":true},bookmarks:["ana:0","pat:0"]},accountId:"test",supaUid:"test",lastTopic:{courseId:"pat",topicId:0},courseId:"lab",go:(...a)=>calls.push(a),openLevelPicker:()=>calls.push(["switch"]),setName:()=>{}};
function flatten(node,arr=[]){if(node==null||node===false)return arr;if(Array.isArray(node)){node.forEach(n=>flatten(n,arr));return arr;}if(typeof node!=="object")return arr;if(typeof node.type==="function")return flatten(node.type(node.props),arr);arr.push(node);flatten(node.props.children,arr);return arr;}
function label(n){if(n==null||typeof n==="boolean")return "";if(Array.isArray(n))return n.map(label).join(" ");if(typeof n!=="object")return String(n);return label(n.props.children);}
function render(name,inputs=[]){cursor=0;states=inputs;return ui[name]({app});}
const stats=ui.studyCourseStats(courses[0],app.progress);assert.equal(stats.live,2);assert.equal(stats.done,1);assert.equal(stats.percent,50);assert.equal(stats.questions,50);
let home=render("HomeView"), nodes=flatten(home);
assert(nodes.some(n=>n.type==="button"&&label(n).includes("Continue studying")));
nodes.find(n=>n.type==="button"&&label(n).includes("Continue studying")).props.onClick();
assert.equal(calls.at(-1)[0],"topic");assert.equal(calls.at(-1)[1].courseId,"ana");assert.equal(calls.at(-1)[1].topicId,1);
for(const [labelText,route] of [["Passco","papers"],["LAMLA","lamla"],["Resources","resources"],["Ranks","ranks"],["Start CBT","daily"]]){nodes.find(n=>n.type==="button"&&label(n).includes(labelText)).props.onClick();assert.equal(calls.at(-1)[0],route);}
let all=flatten(render("CoursesView",["","all"]));assert(all.some(n=>n.type==="h3"&&label(n)==="Human Anatomy"));assert(!all.some(n=>n.type==="h3"&&label(n)==="General Pathology"));
let filtered=flatten(render("CoursesView",["","active"]));assert(filtered.some(n=>n.type==="h3"&&label(n)==="Human Anatomy"));assert(!filtered.some(n=>n.type==="h3"&&label(n).includes("Lab Safety")));
let search=flatten(render("CoursesView",["microscopy","all"]));assert(search.some(n=>n.type==="button"&&label(n).includes("Microscopy")));
let course=flatten(render("CourseView",["","all"]));let vitro=course.find(n=>n.type==="button"&&label(n).includes("Practise in VITRO"));assert(vitro);vitro.props.onClick();assert.equal(calls.at(-1)[0],"vitro");assert.equal(calls.at(-1)[1].courseId,"lab");
app.courseId="unknown";assert(flatten(render("CourseView")).some(n=>n.type==="p"&&label(n).includes("not available")));app.courseId="lab";
console.log("PASS: authored-only counts, cross-semester resume protection, course filter/search, navigation, VITRO and invalid-course fallback.");
// Fixture HTML for responsive checks using the actual JSX and CSS, with
// external/auth-dependent widgets stubbed. Not a production build.
const e=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const cssName=s=>s.replace(/[A-Z]/g,m=>"-"+m.toLowerCase());
const unitless=new Set(["fontWeight","opacity","zIndex","lineHeight","flex","flexShrink","flexGrow","order"]);
const voids=new Set(["input","img","br","hr"]);
function html(n){if(n==null||typeof n==="boolean")return "";if(Array.isArray(n))return n.map(html).join("");if(typeof n!=="object")return e(n);if(typeof n.type==="function")return html(n.type(n.props));const {children,...p}=n.props||{};if(n.type==="fragment")return html(children);const attrs=Object.entries(p).filter(([k,v])=>v!=null&&v!==false&&!k.startsWith("on")&&k!=="key").map(([k,v])=>{let key=k==="className"?"class":k==="htmlFor"?"for":k;let val=k==="style"?Object.entries(v).map(([a,b])=>cssName(a)+":"+b+(typeof b==="number"&&b!==0&&!unitless.has(a)?"px":"")).join(";"):v;return " "+key+"="+JSON.stringify(e(val));}).join("");return "<"+n.type+attrs+">"+(voids.has(n.type)?"":html(children)+"</"+n.type+">");}
const style=fs.readFileSync(path.join(__dirname,"../src/dashboardStyles.js"),"utf8").split("`")[1];
if(process.env.ASCEND_PREVIEW_DIR){for(const name of ["HomeView","CoursesView","CourseView"]){const page=html(render(name));for(const light of [false,true]){fs.writeFileSync(path.join(process.env.ASCEND_PREVIEW_DIR,name+(light?"-light":"")+".html"),'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+ui.CSS+style+'</style></head><body><main class="ascend-root '+(light?"light":"")+'" style="font-family:var(--sans);color:var(--text);background:var(--bg)"><div class="content">'+page+'</div></main></body></html>');}}}
