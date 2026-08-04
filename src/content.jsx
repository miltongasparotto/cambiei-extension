import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app.jsx';

const VISIBLE_KEY = "pp_widget_visible"; // hidden entirely (closed with ×) vs shown
const OPEN_KEY     = "pp_widget_open";    // expanded card vs collapsed bubble

function getStored(key, fallback) {
  return new Promise(resolve => {
    if (!window.chrome?.storage?.local) { resolve(fallback); return; }
    chrome.storage.local.get(key, res => resolve(key in res ? res[key] : fallback));
  });
}
function setStored(key, value) {
  if (!window.chrome?.storage?.local) return;
  chrome.storage.local.set({ [key]: value });
}

function Bubble({ onClick }) {
  return (
    <button
      onClick={onClick}
      title="Abrir Paraguai Price"
      style={{
        position: "fixed", top: 84, right: 16, zIndex: 2147483647,
        width: 56, height: 56, borderRadius: "50%", border: "none", cursor: "pointer",
        background: "#5b52f0", color: "#fff", fontSize: 26,
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 6px 20px rgba(91,82,240,.45)",
        fontFamily: "sans-serif",
      }}
    >
      🛍️
    </button>
  );
}

function CardShell({ onCollapse, onClose, children }) {
  return (
    <div
      style={{
        position: "fixed", top: 84, right: 16, zIndex: 2147483647,
        width: 380, maxWidth: "92vw", height: 620, maxHeight: "82vh",
        borderRadius: 18, overflow: "hidden",
        boxShadow: "0 20px 60px rgba(0,0,0,.35)",
        fontFamily: "sans-serif",
      }}
    >
      {/* small floating close (×) sits above the app's own header/minimize (−) button */}
      <button
        onClick={onClose}
        title="Fechar"
        style={{
          position: "absolute", top: 8, right: 8, zIndex: 10,
          width: 22, height: 22, borderRadius: "50%", border: "none", cursor: "pointer",
          background: "rgba(0,0,0,.28)", color: "#fff", fontSize: 13, lineHeight: 1,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
      >
        ×
      </button>
      {children}
    </div>
  );
}

function FloatingRoot() {
  const [ready, setReady]     = useState(false);
  const [visible, setVisible] = useState(true);
  const [open, setOpen]       = useState(false);

  useEffect(() => {
    Promise.all([getStored(VISIBLE_KEY, true), getStored(OPEN_KEY, false)]).then(([v, o]) => {
      setVisible(v); setOpen(o); setReady(true);
    });
    function onMessage(msg, sender, sendResponse) {
      if (msg?.type === "PP_PING") {
        sendResponse({ ok: true });
        return;
      }
      if (msg?.type === "PP_OPEN") {
        setVisible(true); setOpen(true);
        setStored(VISIBLE_KEY, true); setStored(OPEN_KEY, true);
      }
    }
    chrome.runtime?.onMessage?.addListener(onMessage);
    return () => chrome.runtime?.onMessage?.removeListener(onMessage);
  }, []);

  if (!ready || !visible) return null;

  if (!open) {
    return <Bubble onClick={() => { setOpen(true); setStored(OPEN_KEY, true); }} />;
  }

  return (
    <CardShell
      onClose={() => { setVisible(false); setOpen(false); setStored(VISIBLE_KEY, false); setStored(OPEN_KEY, false); }}
    >
      <App onCollapse={() => { setOpen(false); setStored(OPEN_KEY, false); }} />
    </CardShell>
  );
}

function mount() {
  const HOST_ID = "paraguai-price-widget-host";
  if (document.getElementById(HOST_ID)) return;
  const host = document.createElement("div");
  host.id = HOST_ID;
  document.documentElement.appendChild(host);
  const shadow = host.attachShadow({ mode: "open" });
  const mountPoint = document.createElement("div");
  shadow.appendChild(mountPoint);
  ReactDOM.createRoot(mountPoint).render(<FloatingRoot />);
}

if (document.readyState === "complete" || document.readyState === "interactive") mount();
else document.addEventListener("DOMContentLoaded", mount);
