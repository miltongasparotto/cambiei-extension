// Ensures the content script is present in a tab, then asks it to open the
// widget. Tabs that were already open before the extension was installed or
// reloaded never get the manifest's declarative content script automatically
// — this fills that gap so "click the icon" always works, not just on
// freshly-loaded tabs.

async function isContentScriptAlive(tabId) {
  try {
    const res = await chrome.tabs.sendMessage(tabId, { type: "PP_PING" });
    return !!res?.ok;
  } catch {
    return false;
  }
}

async function ensureContentScript(tabId) {
  if (await isContentScriptAlive(tabId)) return true;
  try {
    await chrome.scripting.executeScript({ target: { tabId }, files: ["dist/content.js"] });
    return true;
  } catch (e) {
    // Fails on chrome://, the Chrome Web Store, and other restricted pages —
    // extensions are not allowed to run there at all.
    console.warn("Paraguai Price: não foi possível rodar nesta página.", e);
    return false;
  }
}

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  const ok = await ensureContentScript(tab.id);
  if (!ok) return;
  // Give a just-injected script a tick to mount and register its listener.
  for (let i = 0; i < 5; i++) {
    try {
      await chrome.tabs.sendMessage(tab.id, { type: "PP_OPEN" });
      return;
    } catch {
      await new Promise(r => setTimeout(r, 80));
    }
  }
});
