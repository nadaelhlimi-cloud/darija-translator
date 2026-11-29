// sidepanel.js : calls my REST web service and shows the translation

// the urls of my service and the user created with add-user.bat
const URL_TO_DARIJA = "http://localhost:8080/darija-translator-service/api/translator/translate";
const URL_TO_ENGLISH = "http://localhost:8080/darija-translator-service/api/translator/to-english";
const USERNAME = "test";
const PASSWORD = "Test@1234";

const textArea = document.getElementById("text");
const result = document.getElementById("result");
const direction = document.getElementById("direction");

// true when we translate english -> darija, false when darija -> english
function toDarija() {
  return direction.value === "to-darija";
}

// when we change the direction : change the labels and the side of the text
direction.addEventListener("change", () => {
  document.getElementById("sourceLabel").textContent = toDarija() ? "English" : "Darija";
  document.getElementById("resultLabel").textContent = toDarija() ? "Darija" : "English";
  result.dir = toDarija() ? "rtl" : "ltr";
  textArea.dir = toDarija() ? "ltr" : "auto";
  result.textContent = "";
});

// 1. call the REST service with fetch : POST + basic authentication
// btoa = encode "test:Test@1234" in base64 for the Authorization header
async function translate() {
  result.textContent = "...";
  const response = await fetch(toDarija() ? URL_TO_DARIJA : URL_TO_ENGLISH, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain; charset=UTF-8",
      "Authorization": "Basic " + btoa(USERNAME + ":" + PASSWORD)
    },
    body: textArea.value
  });
  if (response.ok) {
    result.textContent = await response.text();
  } else {
    result.textContent = "Error " + response.status;
  }
}

document.getElementById("translate").addEventListener("click", translate);

// 2. the selected text is pasted automatically in the panel, then translated
async function pasteSelectedText() {
  const data = await chrome.storage.session.get("selectedText");
  if (data.selectedText) {
    textArea.value = data.selectedText;
    translate();
  }
}
pasteSelectedText();
chrome.storage.onChanged.addListener(pasteSelectedText);

const status = document.getElementById("status");
speechSynthesis.getVoices(); // load the list of voices of the computer

// 3. read aloud (text to speech)
document.getElementById("speak").addEventListener("click", () => {
  status.textContent = "";
  const speech = new SpeechSynthesisUtterance(result.textContent);
  if (toDarija()) {
    // we need an arabic voice on the computer
    // first we look for a moroccan voice (ar-MA), if not any arabic voice
    const voices = speechSynthesis.getVoices();
    const arabicVoice = voices.find(voice => voice.lang === "ar-MA") || voices.find(voice => voice.lang.startsWith("ar"));
    if (!arabicVoice) {
      status.textContent = "No Arabic voice : Windows Settings > Time & language > Speech > Add voices > Arabic";
      return;
    }
    speech.voice = arabicVoice;
    speech.lang = arabicVoice.lang;
  } else {
    speech.lang = "en-US"; // the translation is in english
  }
  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
});

// 4. speech translation : the user speaks -> text -> translation
document.getElementById("mic").addEventListener("click", () => {
  status.textContent = "Speak now...";
  const recognition = new webkitSpeechRecognition();
  recognition.lang = toDarija() ? "en-US" : "ar-MA"; // english or moroccan arabic
  recognition.onresult = (event) => {
    status.textContent = "";
    textArea.value = event.results[0][0].transcript;
    translate();
  };
  recognition.onerror = (event) => {
    if (event.error === "not-allowed") {
      // the side panel can't ask for the microphone, so we ask it one time in a normal tab
      status.textContent = "Allow the microphone in the new tab, then click Speak again.";
      chrome.tabs.create({ url: "permission.html" });
    } else {
      status.textContent = "Microphone error : " + event.error;
    }
  };
  recognition.start();
});
