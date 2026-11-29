<?php
// PHP client of my darija translator service
// to run it : php -S localhost:8002 then open http://localhost:8002

// the 2 urls of my service : english -> darija and darija -> english
$urlToDarija = "http://localhost:8080/darija-translator-service/api/translator/translate";
$urlToEnglish = "http://localhost:8080/darija-translator-service/api/translator/to-english";
$text = "";
$translation = "";
$direction = "to-darija";

// when the user clicks on Translate (the form is sent)
if (isset($_POST["text"])) {
    $text = $_POST["text"];
    $direction = $_POST["direction"];
    $url = ($direction == "to-darija") ? $urlToDarija : $urlToEnglish;

    // call the REST service with cURL : POST + basic authentication (test:Test@1234)
    $curl = curl_init($url);
    curl_setopt($curl, CURLOPT_POST, true);
    curl_setopt($curl, CURLOPT_POSTFIELDS, $text);
    curl_setopt($curl, CURLOPT_HTTPHEADER, ["Content-Type: text/plain; charset=UTF-8"]);
    curl_setopt($curl, CURLOPT_USERPWD, "test:Test@1234");
    curl_setopt($curl, CURLOPT_RETURNTRANSFER, true);
    $translation = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);

    // if it's not 200 (for example 401) we show the error
    if ($status != 200) {
        $translation = "Error " . $status;
    }
}
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Darija Translator - PHP client</title>
    <!-- same colors as the chrome extension (green and red of morocco) -->
    <style>
        body { margin: 0; font-family: "Segoe UI", Arial, sans-serif; background: #f4f6f5; color: #1f2933; }
        header { background: #006233; color: white; padding: 18px 0; text-align: center; }
        header h1 { margin: 0; font-size: 24px; }
        header p { margin: 4px 0 0; opacity: 0.85; }
        main { max-width: 600px; margin: 30px auto; padding: 0 16px; }
        label { display: block; font-size: 13px; font-weight: bold; color: #52606d; margin: 8px 0; text-transform: uppercase; }
        textarea { width: 100%; box-sizing: border-box; height: 120px; padding: 12px; font-size: 15px; font-family: inherit;
                   border: 1px solid #cbd2d9; border-radius: 10px; resize: vertical; }
        button { margin: 12px 0 20px; width: 100%; padding: 12px; border: none; border-radius: 10px;
                 background: #006233; color: white; font-size: 16px; font-weight: bold; cursor: pointer; }
        button:hover { background: #004d28; }
        select { width: 100%; padding: 10px; font-size: 15px; border: 1px solid #006233; border-radius: 10px;
                 color: #006233; background: white; margin-bottom: 14px; font-family: inherit; }
        .row { display: flex; gap: 10px; margin: 12px 0 20px; }
        .row button { margin: 0; }
        .small { width: auto; white-space: nowrap; padding: 12px 18px; background: white; color: #006233; border: 1px solid #006233; font-weight: normal; }
        .small:hover { background: #e6f2ec; }
        #status { color: #c1272d; font-size: 14px; margin-top: 8px; }
        .result { min-height: 50px; padding: 16px; background: white; border-radius: 10px; border-right: 5px solid #c1272d;
                  font-size: 24px; line-height: 1.7; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08); }
    </style>
</head>
<body>
    <header>
        <h1>Darija Translator</h1>
        <p>PHP client — English ⇄ الدارجة المغربية</p>
    </header>
    <main>
        <form method="post">
            <!-- choose the direction of the translation -->
            <select name="direction" id="direction">
                <option value="to-darija" <?= $direction == "to-darija" ? "selected" : "" ?>>English → Darija</option>
                <option value="to-english" <?= $direction == "to-english" ? "selected" : "" ?>>Darija → English</option>
            </select>
            <label>Text</label>
            <textarea name="text" id="text" placeholder="Write a text here"><?= htmlspecialchars($text) ?></textarea>
            <div class="row">
                <button type="submit">Translate</button>
                <!-- type="button" : this button does not send the form -->
                <button type="button" class="small" id="mic">🎤 Speak</button>
            </div>
        </form>
        <!-- the translation, rtl (right to left) only for darija -->
        <label>Translation</label>
        <div class="result" id="result" dir="<?= $direction == "to-darija" ? "rtl" : "ltr" ?>"><?= htmlspecialchars($translation) ?></div>
        <div class="row">
            <button type="button" class="small" id="read">🔊 Read aloud</button>
        </div>
        <div id="status"></div>
    </main>

    <!-- speak and read aloud are made in the browser with javascript (like in the chrome extension) -->
    <script>
        const direction = document.getElementById("direction");
        const status = document.getElementById("status");
        speechSynthesis.getVoices(); // load the list of voices of the computer

        // true when the translation is english -> darija
        function toDarija() {
            return direction.value === "to-darija";
        }

        // read aloud (text to speech)
        document.getElementById("read").addEventListener("click", () => {
            status.textContent = "";
            const speech = new SpeechSynthesisUtterance(document.getElementById("result").textContent);
            if (<?= $direction == "to-darija" ? "true" : "false" ?>) {
                // the translation is in darija, we need an arabic voice on the computer
                const voices = speechSynthesis.getVoices();
                const arabicVoice = voices.find(voice => voice.lang === "ar-MA") || voices.find(voice => voice.lang.startsWith("ar"));
                if (!arabicVoice) {
                    status.textContent = "No Arabic voice on this computer";
                    return;
                }
                speech.voice = arabicVoice;
                speech.lang = arabicVoice.lang;
            } else {
                speech.lang = "en-US";
            }
            speechSynthesis.cancel();
            speechSynthesis.speak(speech);
        });

        // speak : the user speaks -> the text is written -> we send the form (translation)
        document.getElementById("mic").addEventListener("click", () => {
            status.textContent = "Speak now...";
            const recognition = new webkitSpeechRecognition();
            recognition.lang = toDarija() ? "en-US" : "ar-MA";
            recognition.onresult = (event) => {
                document.getElementById("text").value = event.results[0][0].transcript;
                document.querySelector("form").submit();
            };
            recognition.onerror = (event) => {
                status.textContent = "Microphone error : " + event.error;
            };
            recognition.start();
        });
    </script>
</body>
</html>
