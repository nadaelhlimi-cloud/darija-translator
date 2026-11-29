// content.js runs inside every web page
// when the user selects a text with the mouse, we send it to the extension (automatic copy)
document.addEventListener("mouseup", () => {
  const text = window.getSelection().toString().trim();
  if (text !== "") {
    try {
      chrome.runtime.sendMessage({ text: text }).catch(() => {});
    } catch (e) {
      // the extension was reloaded, we need to refresh the page (F5)
    }
  }
});
