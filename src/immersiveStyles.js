const immersiveStyles = `
/* Intro: real loading state only, with no artificial waiting or modal. */
.vl-intro{position:relative;display:grid;place-items:center;min-height:100vh;text-align:center;padding:28px;overflow:hidden;background:radial-gradient(ellipse at 50% 42%,var(--live-dim),transparent 65%),var(--bg)}
.vl-intro-inner{display:grid;justify-items:center;gap:18px;position:relative;max-width:440px}
.vl-intro-rings{position:absolute;width:min(74vw,440px);aspect-ratio:1;border:1px solid var(--line-2);border-radius:50%;animation:vlIntroRing 2s ease-out both;pointer-events:none}
.vl-intro-rings:before,.vl-intro-rings:after{content:"";position:absolute;inset:12%;border:1px solid var(--live);opacity:.25;border-radius:50%}
.vl-intro-rings:after{inset:25%;border-color:var(--amber)}
.vl-intro-mark{display:flex;gap:7px;align-items:flex-end;height:68px;justify-content:center}
.vl-intro-mark i{display:block;width:20px;background:linear-gradient(180deg,var(--amber-2),var(--amber));border-radius:5px;transform-origin:bottom;animation:vlBar .65s cubic-bezier(.18,.9,.3,1) both}
.vl-intro-mark i:nth-child(1){height:28px;animation-delay:.05s}.vl-intro-mark i:nth-child(2){height:46px;animation-delay:.13s}.vl-intro-mark i:nth-child(3){height:68px;animation-delay:.21s}
.vl-intro-copy{font-size:clamp(16px,3vw,20px);color:var(--text-2);line-height:1.6;animation:vlEnter .5s .2s both}
.vl-intro-status{color:var(--text-2);font-size:12px}
.study-brand-banner .study-brand-copy{animation:vlEnter .4s ease both}
.study-brand-banner .study-brand-ridge polyline{stroke-dasharray:850;stroke-dashoffset:850;animation:vlDraw 1.2s .1s ease forwards}
@keyframes vlDraw{to{stroke-dashoffset:0}}@keyframes vlBar{from{transform:scaleY(.08);opacity:.25}to{transform:scaleY(1);opacity:1}}@keyframes vlEnter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes vlIntroRing{from{transform:scale(.65);opacity:0}to{transform:none;opacity:1}}
/* Focus keeps the SAME lesson mounted, preserving reading timer, selections
   and playback. The exit control is never hidden by the focused layout. */
.vl-focus-bar{position:sticky;top:0;z-index:25;background:var(--bg-2);border-bottom:1px solid var(--line-2);padding:10px 16px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.vl-focus-bar strong{color:var(--amber-2);font-size:14px}.vl-focus-bar span{font-size:12px;color:var(--text-2)}
.vl-focus-fixed{position:fixed;inset:0 0 auto;z-index:80;min-height:58px;padding-top:calc(10px + env(safe-area-inset-top,0px));flex-wrap:nowrap}.vl-focus-fixed>div{min-width:0}.vl-focus-fixed button{flex-shrink:0}.shell.vl-focused{padding-top:calc(62px + env(safe-area-inset-top,0px))}
.shell.vl-focused>.side,.shell.vl-focused .topbar,.shell.vl-focused footer{display:none!important}
.shell.vl-focused .content{max-width:960px;margin:0 auto;width:100%}
.shell.vl-focused .learn-reader .lesson-p{font-size:clamp(15.5px,2vw,18px);line-height:1.9}
.shell.vl-focused .learn-reader .lesson-step,.shell.vl-focused .learn-anchor{scroll-margin-top:84px}
.vl-lab,.vl-explorer,.vl-mechanism,.vl-inline-figure{min-width:0;overflow-wrap:anywhere}
.vl-lab-header,.vl-home-card{background:radial-gradient(ellipse at 100% 0,var(--live-dim),transparent 65%),var(--bg-2);border:1px solid var(--line-2);padding:clamp(16px,3vw,26px);border-radius:18px}
.vl-lab-header h1{font-size:clamp(23px,4vw,36px);line-height:1.2;margin:6px 0 12px;color:var(--amber-2)}
.vl-lab-header p,.vl-home-card p{color:var(--text-2);line-height:1.6;font-size:14px}
.vl-home-card{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin:16px 0}
.vl-home-card h3{font-size:19px;margin:4px 0}
.vl-kicker{font-size:11.5px;font-weight:750;color:var(--amber-2)}
.vl-heading{display:flex;justify-content:space-between;align-items:start;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.vl-heading h2,.vl-heading h3{font-size:clamp(17px,2.4vw,21px);line-height:1.35;margin:4px 0}
.vl-count{font:600 11px var(--mono);color:var(--text-2);background:var(--bg-3);padding:6px 9px;border:1px solid var(--line);border-radius:8px;white-space:nowrap}
.vl-tabs{display:flex;gap:7px;flex-wrap:wrap;margin:14px 0}
.vl-tabs button,.vl-structures button{font:600 13px var(--sans);background:var(--bg-3);color:var(--text-2);border:1px solid var(--line-2);border-radius:9px;padding:10px 12px;cursor:pointer;min-height:40px;max-width:100%;text-align:left}
.vl-tabs button[aria-pressed=true],.vl-structures button[aria-pressed=true]{background:var(--amber-dim);color:var(--amber-2);border-color:var(--amber)}
.vl-tabs button:hover,.vl-structures button:hover{border-color:var(--live)}
.vl-explorer,.vl-mechanism{padding:clamp(12px,2.5vw,22px);margin:14px 0}
.vl-body-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(190px,.8fr);gap:12px}
.vl-viewport{background:radial-gradient(ellipse at 50% 45%,var(--live-dim),transparent 70%),var(--bg-3);border:1px solid var(--line);border-radius:14px;position:relative;overflow:hidden;min-width:0}
.vl-viewport canvas{background:radial-gradient(ellipse at 50% 42%,#C3CCD6 0%,#A4B0BE 58%,#8998A9 100%);width:100%;height:clamp(340px,57vw,520px);display:block;touch-action:pan-y;cursor:grab}
.vl-viewport canvas:active{cursor:grabbing}
.vl-orientation{position:absolute;top:10px;left:10px;font-size:11px;color:var(--text-2);pointer-events:none}
.vl-rotate{padding:12px;display:grid;gap:10px}
.vl-rotate label{display:flex;gap:12px;align-items:center;justify-content:space-between;color:var(--text-2);font-size:13px}
.vl-rotate input{min-width:0;width:70%;accent-color:var(--amber)}
.vl-inspector{border:1px solid var(--line);padding:12px;border-radius:14px;min-width:0}
.vl-inspector h3{font-size:16px;margin:0 0 10px}
.vl-structures{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;max-height:280px;overflow:auto;padding:2px}
.vl-structures button{font-size:12px;padding:8px}
.vl-scene{display:block;width:100%;height:clamp(130px,30vw,240px);background:var(--bg-3);border-radius:12px;border:1px solid var(--line);margin-bottom:14px}
.vl-flow{display:flex;align-items:stretch;flex-wrap:wrap;gap:4px}
.vl-node{flex:1 1 90px;min-width:0;border:1px solid var(--line-2);border-radius:10px;background:var(--bg-3);color:var(--text-2);padding:10px 6px;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;text-align:center;font-size:11px;line-height:1.35;cursor:pointer;transition:border-color .2s,background .2s}
.vl-node-symbol{font-weight:750;font-size:13px;color:var(--live);overflow-wrap:anywhere}
.vl-node.active{border-color:var(--amber);background:var(--amber-dim);color:var(--text)}
.vl-node.active .vl-node-symbol{color:var(--amber-2)}.vl-node.visited{border-color:var(--live)}
.vl-connector{position:relative;width:13px;align-self:center;color:var(--text-3);flex-shrink:0;font-size:15px;overflow:hidden}
.vl-connector i{display:none}.vl-connector.moving i{display:block;position:absolute;top:50%;left:0;width:5px;height:5px;border-radius:50%;background:var(--amber);animation:vlFlow .8s linear infinite}
@keyframes vlFlow{from{transform:translateX(-5px)}to{transform:translateX(15px)}}
.vl-stage{padding:14px;background:var(--bg-3);border-radius:10px;margin:12px 0;border-left:3px solid var(--amber);animation:vlEnter .25s ease both}
.vl-stage h4{color:var(--amber-2);font-size:15px;margin:0 0 7px}
.vl-stage p{color:var(--text);font-size:14px;line-height:1.7}
.vl-controls{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.vl-speed{display:flex;gap:6px;color:var(--text-2);font-size:12px;align-items:center}.vl-speed select{background:var(--bg-3);border:1px solid var(--line-2);color:var(--text);border-radius:8px;padding:8px}
.vl-note{font-size:11.5px;color:var(--text-2);margin:10px 0 0;line-height:1.55}
.vl-viewport>.vl-note{padding:0 12px 12px;margin-top:0}
.vl-inline-figure{padding:14px;border:1px solid var(--line);background:var(--bg-3);border-radius:13px;margin:17px 0 4px}
.vl-inline-figure figcaption{font-size:13px;color:var(--text-2);line-height:1.5;margin-bottom:9px}
.vl-inline-figure .vl-illustration{max-width:100%;overflow:hidden;min-height:100px;display:grid;place-items:center}
.vl-illustration>svg{width:100%;height:auto;max-height:430px}
.vl-lab button:focus-visible,.vl-mechanism button:focus-visible,.vl-focus-bar button:focus-visible{outline:2px solid var(--live);outline-offset:2px}
.vl-focus-fixed span{display:inline}
@media(max-width:420px){.vl-focus-fixed span{display:none}}
@media(max-width:700px){.vl-body-grid{grid-template-columns:minmax(0,1fr)}.vl-flow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.vl-connector{display:none}.vl-node{min-height:72px}.vl-structures{max-height:210px}.vl-viewport canvas{height:360px}.vl-home-card .btn{width:100%}}
@media(prefers-reduced-motion:reduce){.vl-intro *,.vl-mechanism *,.vl-lab *,.study-brand-banner *{animation:none!important;transition:none!important}.study-brand-banner .study-brand-ridge polyline{stroke-dashoffset:0}}
`;
export default immersiveStyles;
