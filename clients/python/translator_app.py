# python client of my darija translator service (a small window with tkinter)
# to run it : pip install requests gTTS playsound3 SpeechRecognition sounddevice numpy
# then : python translator_app.py
import tempfile
import tkinter as tk
import requests
import sounddevice
import speech_recognition
from gtts import gTTS
from playsound3 import playsound

# the 2 urls of my service : english -> darija and darija -> english
URL_TO_DARIJA = "http://localhost:8080/darija-translator-service/api/translator/translate"
URL_TO_ENGLISH = "http://localhost:8080/darija-translator-service/api/translator/to-english"

# the colors of the app (same as the chrome extension)
GREEN = "#006233"
RED = "#c1272d"
BACKGROUND = "#f4f6f5"


# called when we click on the Translate button
def translate():
    text = text_input.get("1.0", tk.END).strip()
    result.config(text="...")
    window.update()
    # choose the url with the direction
    url = URL_TO_DARIJA if direction.get() == "English -> Darija" else URL_TO_ENGLISH
    # call the REST service : POST + basic authentication
    response = requests.post(url, data=text.encode("utf-8"),
                             headers={"Content-Type": "text/plain; charset=UTF-8"},
                             auth=("test", "Test@1234"))
    if response.status_code == 200:
        result.config(text=response.content.decode("utf-8"),
                      justify="right" if direction.get() == "English -> Darija" else "left",
                      anchor="e" if direction.get() == "English -> Darija" else "w")
    else:
        result.config(text="Error " + str(response.status_code))


# read aloud : gtts (google text to speech) makes a mp3 file, then we play it
def read_aloud():
    language = "ar" if direction.get() == "English -> Darija" else "en"
    file = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False).name
    gTTS(result.cget("text"), lang=language).save(file)
    playsound(file)


# speak : we record the microphone 5 seconds, google gives the text, then we translate
def speak():
    result.config(text="Speak now... (5 seconds)")
    window.update()
    recording = sounddevice.rec(5 * 16000, samplerate=16000, channels=1, dtype="int16")
    sounddevice.wait()
    audio = speech_recognition.AudioData(recording.tobytes(), 16000, 2)
    language = "en-US" if direction.get() == "English -> Darija" else "ar-MA"
    try:
        text = speech_recognition.Recognizer().recognize_google(audio, language=language)
    except speech_recognition.UnknownValueError:
        result.config(text="I did not understand, try again")
        return
    text_input.delete("1.0", tk.END)
    text_input.insert("1.0", text)
    translate()


# the window
window = tk.Tk()
window.title("Darija Translator - Python client")
window.geometry("520x600")
window.configure(bg=BACKGROUND)

# green title bar
header = tk.Frame(window, bg=GREEN)
header.pack(fill="x")
tk.Label(header, text="Darija Translator", bg=GREEN, fg="white", font=("Segoe UI", 18, "bold")).pack(pady=(12, 0))
tk.Label(header, text="Python client - English <-> Moroccan Darija", bg=GREEN, fg="white", font=("Segoe UI", 10)).pack(pady=(0, 12))

# choose the direction of the translation
direction = tk.StringVar(value="English -> Darija")
menu = tk.OptionMenu(window, direction, "English -> Darija", "Darija -> English")
menu.config(bg="white", fg=GREEN, font=("Segoe UI", 11), relief="solid", bd=1)
menu.pack(fill="x", padx=20, pady=(15, 0))

# the text to translate
tk.Label(window, text="TEXT", bg=BACKGROUND, fg="#52606d", font=("Segoe UI", 9, "bold")).pack(anchor="w", padx=20, pady=(10, 4))
text_input = tk.Text(window, height=5, font=("Segoe UI", 12), relief="solid", bd=1, wrap="word")
text_input.pack(fill="x", padx=20)

# the translate button and the speak button
buttons = tk.Frame(window, bg=BACKGROUND)
buttons.pack(fill="x", padx=20, pady=12)
tk.Button(buttons, text="Translate", command=translate, bg=GREEN, fg="white", activebackground="#004d28",
          activeforeground="white", font=("Segoe UI", 12, "bold"), relief="flat", cursor="hand2").pack(side="left", fill="x", expand=True)
tk.Button(buttons, text="Speak", command=speak, bg="white", fg=GREEN, font=("Segoe UI", 12),
          relief="solid", bd=1, cursor="hand2").pack(side="left", padx=(10, 0), ipadx=10)

# the translation (white box with a red line on the right)
tk.Label(window, text="TRANSLATION", bg=BACKGROUND, fg="#52606d", font=("Segoe UI", 9, "bold")).pack(anchor="w", padx=20, pady=(0, 4))
box = tk.Frame(window, bg=RED)
box.pack(fill="x", padx=20)
result = tk.Label(box, text="", bg="white", font=("Arial", 18), wraplength=440, justify="right", anchor="e", padx=12, pady=12)
result.pack(fill="x", padx=(0, 5))

# the read aloud button
tk.Button(window, text="Read aloud", command=read_aloud, bg="white", fg=GREEN, font=("Segoe UI", 12),
          relief="solid", bd=1, cursor="hand2").pack(anchor="w", padx=20, pady=12, ipadx=10)

window.mainloop()
