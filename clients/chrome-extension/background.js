// background.js = the service worker of the extension (it runs in the background)

// when we click on the icon of the extension, the side panel opens
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

// we create the right-click menu "Traduire en Darija" (only when a text is selected)
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "translate",
    title: "Traduire en Darija",
    contexts: ["selection"]
  });
});

// when we click on the menu : open the side panel and save the selected text
chrome.contextMenus.onClicked.addListener((info, tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
  chrome.storage.session.set({ selectedText: info.selectionText });
});

// when content.js sends a selected text, we save it for the side panel
chrome.runtime.onMessage.addListener((message) => {
  chrome.storage.session.set({ selectedText: message.text });
});
