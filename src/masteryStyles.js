const masteryStyles=`
.am-lab,.am-study{min-width:0;overflow-wrap:anywhere}
.am-lab{padding:clamp(12px,2.4vw,20px);margin:14px 0}
.am-head{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.am-kicker{color:var(--amber-2);font-size:11.5px;font-weight:750;letter-spacing:.04em;margin:0 0 5px}
.am-head h2,.am-head h3{font-size:clamp(17px,2.2vw,22px);margin:3px 0 8px;line-height:1.3}
.am-head p,.am-panel p{color:var(--text-2);font-size:14px;line-height:1.6;margin:0}
.am-pill{font-size:11px;color:var(--text-2);border:1px solid var(--line-2);border-radius:10px;background:var(--bg-3);padding:6px 9px;max-width:100%}
.am-tabs{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0}
.am-tabs button,.am-structures button{min-height:42px;font:650 12px var(--sans);color:var(--text-2);border:1px solid var(--line-2);background:var(--bg-3);border-radius:9px;padding:9px 11px;text-align:left;cursor:pointer;min-width:0}
.am-tabs button[aria-pressed=true],.am-structures button[aria-pressed=true]{background:var(--amber-dim);color:var(--amber-2);border-color:var(--amber)}
.am-tabs button:hover,.am-structures button:hover{border-color:var(--live)}
.am-workspace{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(210px,.85fr);gap:14px;align-items:start}
.am-viewport{position:relative;border:1px solid var(--line-2);background:radial-gradient(ellipse at 50% 45%,var(--live-dim),transparent 68%),var(--bg);border-radius:15px;overflow:hidden;min-width:0}
.am-view-head{display:flex;justify-content:space-between;gap:8px;padding:11px 12px;font-size:11px;color:var(--text-2)}
.am-viewport canvas{background:radial-gradient(ellipse at 50% 42%,#C3CCD6 0%,#A4B0BE 58%,#8998A9 100%);width:100%;height:clamp(390px,62vw,580px);display:block;touch-action:pan-y;cursor:grab}
.am-viewport canvas:active{cursor:grabbing}
.am-loading{position:absolute;inset:40px 0 130px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;background:var(--bg-2);padding:18px;color:var(--text-2);pointer-events:auto}
.am-view-controls{display:flex;gap:7px;flex-wrap:wrap;padding:9px;justify-content:center}
.am-view-controls .btn{min-height:36px}
.am-range{display:grid;gap:7px;padding:10px 14px}
.am-range label{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--text-2);font-size:12px}
.am-range input{width:70%;accent-color:var(--amber);min-width:0}
.am-inspector{border:1px solid var(--line);border-radius:14px;background:var(--bg-2);padding:13px;min-width:0}
.am-inspector h3{font-size:15px;margin:4px 0 10px}
.am-checks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 8px;margin-bottom:12px}
.am-checks label{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text-2);line-height:1.35;min-height:36px}
.am-checks input{accent-color:var(--amber);width:16px;height:16px;flex-shrink:0}
.am-search{display:grid;gap:6px;color:var(--text-2);font-size:13px;margin:12px 0;max-width:100%}
.am-search input,.am-search select{font:inherit;min-width:0;max-width:100%;padding:10px 12px;border-radius:9px;border:1px solid var(--line-2);background:var(--bg-3);color:var(--text)}
.am-structures{display:grid;grid-template-columns:minmax(0,1fr);gap:5px;max-height:240px;overflow:auto;padding:2px}
.am-detail,.am-reference{border:1px solid var(--line-2);border-left:3px solid var(--amber);background:var(--bg-3);padding:13px;border-radius:11px;margin-top:13px}
.am-detail h3,.am-reference h3{color:var(--amber-2);font-size:16px;line-height:1.4}
.am-detail p,.am-reference p{font-size:13px;color:var(--text);line-height:1.7;margin:6px 0}
.am-reference-figure{display:grid;grid-template-columns:minmax(110px,190px) minmax(0,1fr);gap:14px;align-items:start}.am-reference-figure figure{margin:0;min-width:0}.am-reference-figure img{width:100%;height:auto;display:block;border-radius:7px}.am-reference-figure figcaption{color:var(--text-2);font-size:10.5px;line-height:1.4;margin-top:5px}.am-reference a,.am-lab a{color:var(--live);font-size:12px}
.am-note{font-size:12px!important;color:var(--text-2);line-height:1.65;margin:11px 0!important}
.am-header{background:radial-gradient(ellipse at 100% 0,var(--live-dim),transparent 65%),var(--bg-2);border:1px solid var(--line-2);border-radius:18px;padding:clamp(16px,3vw,28px);margin:8px 0 16px}
.am-header h1{font-size:clamp(25px,4vw,36px);color:var(--amber-2);line-height:1.2;margin:7px 0 12px}
.am-header p:not(.am-kicker){font-size:14px;color:var(--text-2);line-height:1.65}
.am-stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;margin:12px 0}
.am-stat-grid>.card{display:grid;gap:7px;padding:15px;min-width:0}
.am-stat-grid span,.am-stat-grid small{font-size:12px;color:var(--text-2)}
.am-stat-grid strong{font-size:clamp(23px,3vw,30px);color:var(--amber-2);font-variant-numeric:tabular-nums}
.am-panel{margin:12px 0;padding:clamp(13px,2vw,20px)}
.am-panel h3{font-size:18px;margin:0 0 8px}
.am-meter{height:8px;overflow:hidden;background:var(--bg-3);border-radius:20px;border:1px solid var(--line);margin:12px 0}
.am-meter i{height:100%;display:block;background:linear-gradient(90deg,var(--live),var(--amber));border-radius:20px;transition:width .3s}
.am-topic{display:flex;align-items:center;justify-content:space-between;gap:10px;border:0;border-bottom:1px solid var(--line);padding:12px 0;background:transparent;color:var(--text);font:inherit;font-size:13px;text-align:left;width:100%;cursor:pointer;min-height:44px}
.am-topic:hover{color:var(--amber-2)}.am-topic span{min-width:0}.am-topic small{display:block;font-size:11px;color:var(--text-2);margin-top:3px}.am-topic strong{flex:none;text-align:right;font-size:12px;color:var(--amber-2);max-width:42%}
.am-section{font-size:20px;margin-top:20px}
.am-flash{padding:clamp(16px,3vw,28px);background:linear-gradient(140deg,var(--bg-2),var(--live-dim));animation:amEnter .24s ease both;display:grid;gap:14px}
.am-flash h2{font-size:clamp(19px,3vw,24px);line-height:1.5}
.am-answer{border-left:3px solid var(--amber);background:var(--bg-3);border-radius:10px;padding:16px;color:var(--text);white-space:pre-line;font-size:15px;line-height:1.8;animation:amEnter .2s ease both}
.am-rate{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.am-rate .btn{display:flex;flex-direction:column;white-space:normal;min-width:0;gap:5px;align-items:center}
.am-rate small{font-size:11px}
.am-study .btn,.am-lab .btn{min-height:40px}
.am-study button:focus-visible,.am-lab button:focus-visible{outline:2px solid var(--live);outline-offset:2px}
@keyframes amEnter{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@media(max-width:760px){.am-workspace{grid-template-columns:minmax(0,1fr)}.am-viewport canvas{height:430px}.am-structures{grid-template-columns:repeat(2,minmax(0,1fr));max-height:200px}.am-rate{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:420px){.am-reference-figure{grid-template-columns:minmax(0,1fr)}.am-reference-figure img{max-width:200px;margin:auto}.am-viewport canvas{height:360px}.am-checks{grid-template-columns:minmax(0,1fr)}.am-stat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.am-study *,.am-lab *{animation:none!important;transition:none!important}}
`;
export default masteryStyles;
