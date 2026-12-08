export const UI_CSS = `
.ow-panel { position:fixed; top:12px; left:12px; width:300px; max-height:calc(100vh - 24px); overflow:auto;
  background:rgba(10,14,24,.88); border:1px solid #253049; border-radius:10px; padding:14px;
  box-shadow:0 8px 30px rgba(0,0,0,.5); font-size:13px; z-index:10; }
.ow-panel h1 { margin:0 0 10px; font-size:18px; letter-spacing:.5px; }
.ow-panel h1 small { color:#7d8aa8; font-size:11px; font-weight:400; }
.ow-section { margin:10px 0; padding-top:10px; border-top:1px solid #1d2740; display:flex; flex-wrap:wrap; gap:6px; }
.ow-section label { display:block; width:100%; color:#9aa6c2; margin-bottom:4px; }
.ow-section input, .ow-section select { width:100%; box-sizing:border-box; background:#0d1424; color:#e6e9f0;
  border:1px solid #2c3a58; border-radius:5px; padding:5px 6px; margin-bottom:6px; }
.ow-section button, .ow-time button { flex:1; min-width:70px; background:#1b2b4a; color:#e6e9f0;
  border:1px solid #2c3e63; border-radius:5px; padding:6px; cursor:pointer; }
.ow-section button:hover, .ow-time button:hover { background:#263a63; }
.ow-telemetry { position:fixed; top:12px; right:12px; width:230px; background:rgba(10,14,24,.88);
  border:1px solid #253049; border-radius:10px; padding:12px; font-size:12px; z-index:10; }
.ow-tel-row { display:flex; justify-content:space-between; padding:3px 0; }
.ow-tel-label { color:#8b98b6; }
.ow-tel-value { font-variant-numeric:tabular-nums; color:#e6e9f0; }
.ow-disclaimers { position:fixed; bottom:10px; left:12px; background:rgba(10,14,24,.82);
  border:1px solid #253049; border-radius:8px; padding:8px 10px; font-size:11px; color:#9aa6c2; z-index:10; }
.ow-disclaimer-line { padding:1px 0; }
.ow-planning { margin-top:10px; padding:8px; border-radius:6px; background:#14203a; color:#bcd0f0; font-size:11px; }
.ow-planning:empty { display:none; }
.ow-post-warning { margin-top:8px; padding:8px; border-radius:6px; background:#4a2018; color:#ffd5c5; font-size:11px; }
.ow-error { margin-top:8px; padding:8px; border-radius:6px; background:#5a1818; color:#ffd5d5; font-size:11px; }
`;
