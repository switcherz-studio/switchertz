const VIEWER = chrome.runtime.getURL("viewer.html");

// Allow Spotify and Discord to be shown inside this extension's own page only.
async function setupRules() {
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: [1],
    addRules: [{
      id: 1,
      priority: 1,
      action: {
        type: "modifyHeaders",
        responseHeaders: [
          { header: "x-frame-options", operation: "remove" },
          { header: "content-security-policy", operation: "remove" },
          { header: "content-security-policy-report-only", operation: "remove" }
        ]
      },
      condition: {
        initiatorDomains: [chrome.runtime.id],
        requestDomains: ["spotify.com", "discord.com"],
        resourceTypes: ["sub_frame"]
      }
    }]
  });
}
chrome.runtime.onInstalled.addListener(setupRules);
chrome.runtime.onStartup.addListener(setupRules);

async function openViewer() {
  await setupRules();
  const tabs = await chrome.tabs.query({ url: VIEWER });
  let tab = tabs[0];
  if (tab) tab = await chrome.tabs.update(tab.id, { active: true });
  else tab = await chrome.tabs.create({ url: VIEWER });
  await chrome.windows.update(tab.windowId, { focused: true, state: "fullscreen" });
  return tab;
}

chrome.action.onClicked.addListener(openViewer);

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== "switch-site") return;
  const tabs = await chrome.tabs.query({ url: VIEWER });
  if (!tabs.length) { await openViewer(); return; }
  const tab = tabs[0];
  await chrome.tabs.update(tab.id, { active: true });
  await chrome.windows.update(tab.windowId, { focused: true });
  chrome.tabs.sendMessage(tab.id, { type: "toggle" }).catch(() => {});
});
