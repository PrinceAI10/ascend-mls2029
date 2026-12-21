// ASCEND student dashboard. Uses existing theme tokens only.
const dashboardStyles = `
.study-ui{display:flex;flex-direction:column;gap:20px}
.study-ui h1,.study-ui h2,.study-ui h3{overflow-wrap:anywhere}
.study-ui h1{font-size:clamp(26px,4vw,36px);line-height:1.13;letter-spacing:-.035em}
.study-ui h2{font-size:clamp(17px,2.5vw,21px);line-height:1.3;letter-spacing:-.02em}
.study-ui p{line-height:1.55}
.study-ui button{overflow-wrap:anywhere}
.study-ui button:focus-visible,.study-ui summary:focus-visible,.study-ui input:focus-visible{outline:2px solid var(--live);outline-offset:3px}
.study-header{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap}
.study-header p{margin-top:5px;color:var(--text-2);font-size:14px}
.study-switch{display:inline-flex;align-items:center;gap:8px;min-height:42px;padding:8px 12px;border-radius:var(--r-sm);border:1px solid var(--line-2);background:var(--bg-2);color:var(--text);font-size:13px;cursor:pointer}
.study-switch:hover{border-color:var(--amber)}
.study-top-grid,.study-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}
.study-top-grid{grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);align-items:stretch}
.study-top-grid>*{min-width:0}
.study-top-grid>:only-child{grid-column:1/-1}
.study-ui .study-welcome{padding:clamp(18px,3vw,28px);background:radial-gradient(ellipse at 100% 0%,var(--live-dim),transparent 65%),linear-gradient(145deg,var(--bg-2),var(--bg-3));border-color:var(--line-2);display:flex;flex-direction:column;justify-content:space-between;gap:18px;min-width:0}
.study-welcome .study-label{color:var(--amber-2);font-weight:700;font-size:12px}
.study-welcome h2{font-size:clamp(22px,3vw,30px);margin:7px 0 6px}
.study-welcome p{color:var(--text-2);font-size:14px}
.study-welcome .study-resume{padding-top:15px;border-top:1px solid var(--line-2);display:flex;flex-direction:column;align-items:flex-start;gap:8px}
.study-resume strong{font-size:17px;line-height:1.4;overflow-wrap:anywhere}
.study-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.study-actions .btn{min-height:44px;white-space:normal}
.study-ui .ascend-exam-countdown{margin-top:0;height:100%;min-width:0}
.study-ui .ascend-exam-units{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.study-ui .ascend-exam-unit{min-width:0;padding:10px 3px}
.study-ui .ascend-exam-number{font-size:clamp(18px,3vw,30px)}
.study-ui .ascend-exam-label{font-size:10px;letter-spacing:0}
.study-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.study-ui .study-metric{min-width:0;display:flex;flex-direction:column;gap:8px;justify-content:space-between;text-align:left;padding:14px;min-height:108px}
.study-metric-label{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--text-2)}
.study-metric-label svg{color:var(--amber-2);flex-shrink:0}
.study-metric-value{font-size:clamp(19px,3vw,27px);font-weight:750;line-height:1.15;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.study-meta{color:var(--text-2);font-size:12px;line-height:1.45}
.study-section{min-width:0;display:flex;flex-direction:column;gap:10px}
.study-section-head{display:flex;align-items:center;justify-content:space-between;gap:9px;flex-wrap:wrap}
.study-section-head p{font-size:13px;color:var(--text-2);margin-top:3px}
.study-link{background:none;color:var(--amber-2);font-weight:650;font-size:13px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;padding:6px 0}
.study-ui .study-meter{display:block;width:100%;height:7px;overflow:hidden;border-radius:999px;background:var(--line-2)}
.study-meter>span{display:block;height:100%;background:linear-gradient(90deg,var(--live),var(--amber));border-radius:999px;transition:width .3s ease}
.study-daily{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.study-daily>div:nth-child(2){flex:1;min-width:110px}
.study-daily .btn{margin-left:auto}
.study-ring{position:relative;flex-shrink:0;display:flex}
.study-ring>span{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;font-weight:700}
.study-quick-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.study-ui .study-quick{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:10px;min-width:0;text-align:left;padding:13px;min-height:105px;overflow:visible;color:var(--text)}
.study-icon{display:inline-grid;place-items:center;width:36px;height:36px;flex-shrink:0;border-radius:10px;color:var(--amber-2);background:var(--amber-dim)}
.study-quick:nth-child(even) .study-icon{background:var(--live-dim);color:var(--live)}
.study-quick strong{font-size:14px;line-height:1.3}
.study-quick small{display:block;color:var(--text-2);font-size:12px;line-height:1.35;margin-top:2px}
.study-course-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.study-course-card{display:flex;flex-direction:column;gap:11px;min-width:0;text-align:left;align-items:stretch}
.study-course-card h3{font-size:17px;line-height:1.35}
.study-course-card .study-course-top,.study-course-card .study-course-foot{display:flex;align-items:center;justify-content:space-between;gap:8px}
.study-course-code{color:var(--amber-2);font-size:12px;font-weight:700;letter-spacing:.025em}
.study-course-foot{color:var(--text-2);font-size:12px}
.study-course-foot svg{color:var(--amber-2);flex-shrink:0}
.study-course-card .study-course-progress{display:flex;justify-content:space-between;gap:6px;align-items:baseline;color:var(--text-2);font-size:12px}
.study-course-card .study-course-progress b{color:var(--text)}
.study-filter-row{display:flex;flex-wrap:wrap;gap:7px}
.study-filter{padding:9px 12px;border-radius:999px;border:1px solid var(--line-2);background:var(--bg-2);color:var(--text-2);cursor:pointer;font-size:13px;min-height:39px}
.study-filter[aria-pressed="true"]{border-color:var(--amber);background:var(--amber-dim);color:var(--amber-2);font-weight:700}
.study-search{position:relative}
.study-search>svg{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--text-2);pointer-events:none}
.study-ui .study-search input{width:100%;padding-left:42px;min-height:46px;margin:0}
.study-results{display:grid;gap:8px}
.study-result{width:100%;text-align:left;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px}
.study-result>span:first-child{min-width:0;font-weight:600;overflow-wrap:anywhere}
.study-result svg{flex-shrink:0;color:var(--amber-2)}
.study-topic-head{display:flex;flex-direction:column;gap:12px}
.study-topic-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.study-topic-stats>div{min-width:0;display:flex;flex-direction:column;gap:3px}
.study-topic-stats strong{font-size:clamp(19px,3vw,26px);font-variant-numeric:tabular-nums}
.study-ui .study-detail{padding:0;overflow:visible}
.study-detail summary{display:flex;align-items:center;justify-content:space-between;gap:12px;cursor:pointer;padding:16px;color:var(--text);font-weight:650;list-style:none}
.study-detail summary::-webkit-details-marker{display:none}
.study-detail[open] summary>svg{transform:rotate(90deg)}
.study-detail>div{padding:0 14px 14px}
.study-ui .study-widgets>*{min-width:0}
.study-widgets:empty{display:none}
.study-two.study-widgets>:only-child{grid-column:1/-1}
.study-ui .study-widgets>.card{margin-top:0!important}
.study-footer{text-align:center;color:var(--text-2);font-size:12px;line-height:1.6;padding:5px 0}
.study-empty{color:var(--text-2);font-size:14px;padding:16px;background:var(--bg-2);border:1px solid var(--line);border-radius:var(--r)}
@media(max-width:760px){
 .study-top-grid,.study-two{grid-template-columns:1fr}
 .study-ui{gap:16px}
 .study-ui .study-welcome{gap:14px}
}
@media(max-width:540px){
 .study-course-grid,.study-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .study-ui .study-course-card{padding:12px;gap:8px}
 .study-course-card h3{font-size:15px}
 .study-course-card .study-course-top{align-items:flex-start;flex-wrap:wrap}
 .study-metrics{gap:6px}
 .study-ui .study-metric{padding:10px;min-height:96px;gap:6px}
 .study-metric-label{font-size:11px;flex-wrap:wrap;gap:4px}
 .study-meta{font-size:11px}
 .study-ui .study-quick{min-height:94px}
}
@media(max-width:350px){
 .study-course-grid{grid-template-columns:1fr}
 .study-metrics{grid-template-columns:1fr}
 .study-topic-stats{grid-template-columns:1fr}
}
@media(prefers-reduced-motion:reduce){.study-meter>span{transition:none}}
`;
export default dashboardStyles;
