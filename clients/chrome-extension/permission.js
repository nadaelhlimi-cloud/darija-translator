// we ask the microphone permission one time for the extension
// (the side panel can't show this question, a normal tab can)
navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => {
    // permission ok, we stop the microphone directly, we only wanted the permission
    stream.getTracks().forEach(track => track.stop());
    document.getElementById("message").textContent =
      "Microphone allowed. You can close this tab and click Speak again in the side panel.";
  })
  .catch(() => {
    document.getElementById("message").textContent = "Microphone refused.";
  });
