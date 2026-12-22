// ASCEND learning workspace. Existing brand tokens supply every colour.
const learningStyles = `
.learn-reader,.learn-quiz{min-width:0;overflow-wrap:anywhere}
.learn-reader .learn-hero,.learn-quiz .learn-score{
  padding:clamp(16px,3vw,30px);border:1px solid var(--line-2);border-radius:20px;
  background:radial-gradient(ellipse at 100% 0,var(--live-dim),transparent 62%),linear-gradient(145deg,var(--bg-2),var(--bg-3));
  animation:ascendLearningIn .35s ease both
}
.learn-title{font-size:clamp(25px,4.1vw,38px);line-height:1.16;letter-spacing:-.035em;margin:14px 0 16px;color:var(--amber-2)}
.learn-meta{display:flex;flex-wrap:wrap;align-items:center;gap:5px 10px;font-size:12px;color:var(--text-2);line-height:1.5}
.learn-reader .learn-hero .btn{min-height:36px;max-width:100%;white-space:normal}
.learn-jump{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}
.learn-jump button,.learn-filters button{border:1px solid var(--line-2);border-radius:10px;background:var(--bg-2);color:var(--text-2);padding:10px 13px;font:inherit;font-size:13px;font-weight:650;cursor:pointer;min-height:40px;transition:background .18s,border-color .18s,color .18s}
.learn-jump button:hover,.learn-filters button:hover,.learn-filters button[aria-pressed=true]{background:var(--amber-dim);border-color:var(--amber);color:var(--amber-2)}
.learn-journey{border:1px solid var(--line);background:var(--bg-2);border-radius:16px;padding:clamp(12px,2.5vw,20px);margin:12px 0 20px;min-width:0}
.learn-section-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.learn-section-head h3,.learn-quiz-map h3{font-size:clamp(15px,2vw,18px);line-height:1.3;color:var(--text);margin:0}
.learn-section-head .mono{color:var(--amber-2);font-size:12px;font-weight:600}
.learn-progress{height:7px;border-radius:999px;overflow:hidden}
.learn-progress i{transition:width .25s ease;background:linear-gradient(90deg,var(--live),var(--amber))}
.learn-step-grid,.learn-map-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(42px,1fr));gap:7px;margin-top:13px}
.learn-step-grid button,.learn-map-grid button{min-width:0;min-height:42px;border:1px solid var(--line-2);border-radius:9px;background:var(--bg-3);color:var(--text-2);font:700 12px var(--mono);cursor:pointer;transition:background .18s,border-color .18s,transform .18s}
.learn-step-grid button:hover,.learn-map-grid button:hover{border-color:var(--amber);color:var(--amber-2)}
.learn-step-grid button.current,.learn-map-grid button.current{background:var(--amber-dim);color:var(--amber-2);border:2px solid var(--amber)}
.learn-current-title{font-size:13px;color:var(--text-2);margin:12px 0 0;line-height:1.5}
.learn-reader .lesson{gap:18px}
.learn-reader .lesson-step{padding:clamp(16px,3vw,28px);padding-left:clamp(24px,4vw,36px);border-radius:14px;opacity:1;scroll-margin-top:110px}
.learn-reader .lesson-step:before{left:9px;width:3px;box-shadow:none;background:var(--line-2)}
.learn-reader .lesson-step-active:before{background:var(--amber)}
.learn-reader .lesson-q{font-size:clamp(17px,2.3vw,20px);align-items:flex-start}
.learn-reader .lesson-p{font-size:clamp(15px,1.7vw,16.5px);line-height:1.85}
.learn-reader .lesson-p-question{border-color:var(--live);background:var(--live-dim)}
.learn-reader .lesson-p-question-label{color:var(--live)}
.learn-reader .lesson-p-insight{border-color:var(--amber);background:var(--amber-dim)}
.learn-reader .lesson-p-insight-label{color:var(--amber-2)}
.learn-anchor{scroll-margin-top:110px}
.learn-recall-intro{color:var(--text-2);font-size:14px;line-height:1.6;margin:0 0 14px}
.learn-recall-item{padding:0!important;overflow:hidden}
.learn-recall-toggle{display:flex;align-items:center;gap:12px;width:100%;border:0;padding:16px;text-align:left;background:transparent;color:var(--text);cursor:pointer;font:inherit;min-height:56px}
.learn-recall-toggle:hover{background:var(--live-dim)}
.learn-recall-question{flex:1;min-width:0;font-weight:650;line-height:1.5}
.learn-recall-action{display:flex;align-items:center;gap:3px;color:var(--amber-2);font-size:12px;font-weight:700;flex-shrink:0}
.learn-recall-action svg{transition:transform .18s}
.learn-recall-toggle[aria-expanded=true] .learn-recall-action svg{transform:rotate(90deg)}
.learn-recall .learn-answer{margin:0 16px 16px;padding:15px;border-radius:10px;border:1px solid var(--line);background:var(--bg-3);white-space:pre-line;color:var(--text);line-height:1.8;animation:ascendLearningIn .22s ease both}
.learn-recall .learn-answer[hidden]{display:none!important}
.learn-assess{border-color:var(--amber)!important;background:linear-gradient(125deg,var(--amber-dim),var(--live-dim))!important}
.learn-kicker{font-size:12px;color:var(--amber-2);font-weight:700;margin-bottom:8px}
.learn-start h2{line-height:1.3}
.learn-mode-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:20px 0}
.learn-mode{padding:22px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;min-width:0;border-radius:18px;background:linear-gradient(145deg,var(--bg-2),var(--live-dim));transition:transform .2s,border-color .2s}
.learn-mode:hover{transform:translateY(-3px);border-color:var(--amber)}
.learn-mode-icon{display:grid;place-items:center;width:48px;height:48px;background:var(--amber-dim);color:var(--amber-2);border-radius:13px}
.learn-mode-link{display:flex;align-items:center;gap:5px;color:var(--amber-2);font-size:13px;font-weight:700;margin-top:16px}
.learn-quiz-top{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.learn-progress-label{display:flex;justify-content:space-between;gap:8px;margin-bottom:8px;color:var(--text-2);font-size:13px}
.learn-quiz-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(190px,240px);gap:16px;margin-top:20px;align-items:start}
.learn-question{padding:clamp(14px,2.5vw,24px);min-width:0}
.learn-question-body{animation:ascendLearningIn .24s ease both}
.learn-question h3{font-size:clamp(17px,2.2vw,21px);line-height:1.5;margin:0 0 18px}
.learn-quiz .opt{line-height:1.5;min-height:48px;overflow-wrap:anywhere;color:var(--text)}
.learn-quiz .opt:disabled{opacity:1;cursor:default}
.learn-quiz .opt>span:last-child{min-width:0}
.learn-quiz-actions{display:flex;justify-content:space-between;gap:10px;margin-top:18px;flex-wrap:wrap}
.learn-quiz-actions .btn{min-height:42px}
.learn-quiz-map{padding:16px;min-width:0}
.learn-map-grid{grid-template-columns:repeat(4,minmax(0,1fr));max-height:310px;overflow:auto;padding:2px}
.learn-map-grid button.answered{background:var(--live-dim);border-color:var(--live);color:var(--text)}
.learn-map-grid button.current{border-color:var(--amber);color:var(--amber-2)}
.learn-map-legend{display:flex;gap:6px 10px;flex-wrap:wrap;color:var(--text-2);font-size:11px;margin-top:10px}
.learn-map-legend span{display:flex;gap:5px;align-items:center}
.learn-dot{display:inline-block;width:10px;height:10px;background:var(--bg-3);border:1px solid var(--line-2);border-radius:3px}
.learn-dot.answered{background:var(--live-dim);border-color:var(--live)}
.learn-feedback{animation:ascendLearningIn .25s ease both}
.learn-score-ring{width:150px;aspect-ratio:1;border-radius:50%;padding:9px;margin:18px auto;background:conic-gradient(var(--amber) 0 var(--score),var(--line-2) var(--score) 100%)}
.learn-score-ring>div{width:100%;height:100%;border-radius:50%;background:var(--bg-2);display:grid;align-content:center;gap:5px}
.learn-score-ring strong{font-size:34px;font-weight:800;line-height:1;color:var(--amber-2)}
.learn-score-ring span{font-size:12px;color:var(--text-2)}
.learn-result-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:440px;margin:18px auto}
.learn-result-stats>div{padding:12px 5px;border-radius:12px;background:var(--bg-2);border:1px solid var(--line);display:grid;gap:4px}
.learn-result-stats strong{font-size:22px;color:var(--amber-2)}
.learn-result-stats span{font-size:12px;color:var(--text-2)}
.learn-results>.learn-section-head{margin:24px 0 12px}
.learn-filters{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.learn-empty{padding:18px;color:var(--text-2);background:var(--bg-2);border-radius:12px}
.learn-reader button:focus-visible,.learn-quiz button:focus-visible{outline:2px solid var(--live);outline-offset:3px}
@keyframes ascendLearningIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:760px){
 .learn-quiz-layout{grid-template-columns:minmax(0,1fr)}
 .learn-map-grid{grid-template-columns:repeat(auto-fit,minmax(42px,1fr));max-height:175px}
 .learn-mode-grid{grid-template-columns:minmax(0,1fr)}
 .learn-jump button{flex:1 1 auto}
 .learn-reader .lesson-step,.learn-anchor{scroll-margin-top:95px}
}
@media(max-width:420px){
 .learn-recall-toggle{padding:12px;gap:8px;flex-wrap:wrap}
 .learn-recall-question{flex-basis:calc(100% - 40px)}
 .learn-recall-action{margin-left:35px}
 .learn-recall .learn-answer{margin:0 12px 12px;padding:12px}
 .learn-map-grid,.learn-step-grid{gap:6px}
 .learn-result-stats span{font-size:11px}
}
@media(prefers-reduced-motion:reduce){
 .learn-reader *,.learn-quiz *{animation:none!important;transition:none!important;scroll-behavior:auto!important}
}
`;
export default learningStyles;
