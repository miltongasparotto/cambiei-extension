import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app.jsx';

document.body.style.margin = "0";
document.body.style.background = "#e7e7ee";
document.body.style.display = "flex";
document.body.style.alignItems = "center";
document.body.style.justifyContent = "center";
document.body.style.minHeight = "100vh";

const host = document.createElement("div");
host.style.width = "380px";
host.style.height = "620px";
host.style.borderRadius = "18px";
host.style.overflow = "hidden";
host.style.boxShadow = "0 20px 60px rgba(0,0,0,.35)";
document.getElementById("root").appendChild(host);

const shadow = host.attachShadow({ mode: "open" });
const mountPoint = document.createElement("div");
mountPoint.style.width = "100%";
mountPoint.style.height = "100%";
shadow.appendChild(mountPoint);

ReactDOM.createRoot(mountPoint).render(<App />);
