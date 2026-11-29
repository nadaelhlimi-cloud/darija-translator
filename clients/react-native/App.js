// react native mobile app of my darija translator service (tested with expo go on iphone)
import React, { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import * as Speech from "expo-speech";

// on the phone "localhost" is the phone itself, so we put the ip of the pc (cmd > ipconfig)
// the phone and the pc must be on the same wifi
const URL_TO_DARIJA = "http://192.168.11.106:8080/darija-translator-service/api/translator/translate";
const URL_TO_ENGLISH = "http://192.168.11.106:8080/darija-translator-service/api/translator/to-english";
const AUTH = "Basic dGVzdDpUZXN0QDEyMzQ="; // "test:Test@1234" in base64

export default function App() {
  const [text, setText] = useState("");
  const [translation, setTranslation] = useState("");
  const [toDarija, setToDarija] = useState(true); // true : english -> darija, false : darija -> english

  // call the REST service with fetch : POST + basic authentication
  async function translate() {
    setTranslation("...");
    const response = await fetch(toDarija ? URL_TO_DARIJA : URL_TO_ENGLISH, {
      method: "POST",
      headers: { "Content-Type": "text/plain; charset=UTF-8", Authorization: AUTH },
      body: text,
    });
    if (response.ok) {
      setTranslation(await response.text());
    } else {
      setTranslation("Error " + response.status);
    }
  }

  // the screen : green header, direction button, text, translate button, translation, read aloud
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Darija Translator</Text>
        <Text style={styles.subtitle}>English ⇄ الدارجة المغربية</Text>
      </View>

      <View style={styles.content}>
        {/* button to change the direction of the translation */}
        <TouchableOpacity style={styles.speakButton} onPress={() => { setToDarija(!toDarija); setTranslation(""); }}>
          <Text style={styles.speakText}>{toDarija ? "English → Darija  ⇄" : "Darija → English  ⇄"}</Text>
        </TouchableOpacity>

        <Text style={[styles.label, { marginTop: 14 }]}>{toDarija ? "ENGLISH" : "DARIJA"}</Text>
        <TextInput style={styles.input} multiline placeholder="Write a text (or use the 🎤 of the keyboard)"
                   placeholderTextColor="#9aa5b1" value={text} onChangeText={setText} />

        <TouchableOpacity style={styles.button} onPress={translate}>
          <Text style={styles.buttonText}>Translate</Text>
        </TouchableOpacity>

        <Text style={styles.label}>{toDarija ? "DARIJA" : "ENGLISH"}</Text>
        <View style={styles.result}>
          <Text style={[styles.resultText, { textAlign: toDarija ? "right" : "left" }]}>{translation}</Text>
        </View>

        <TouchableOpacity style={styles.speakButton} onPress={() => Speech.speak(translation, { language: toDarija ? "ar" : "en-US" })}>
          <Text style={styles.speakText}>🔊 Read aloud</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// the styles (same colors as the chrome extension)
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f4f6f5" },
  header: { backgroundColor: "#006233", paddingTop: 60, paddingBottom: 16, alignItems: "center" },
  title: { color: "white", fontSize: 24, fontWeight: "bold" },
  subtitle: { color: "white", opacity: 0.85, marginTop: 4 },
  content: { padding: 20 },
  label: { color: "#52606d", fontSize: 12, fontWeight: "bold", marginBottom: 6 },
  input: { backgroundColor: "white", borderWidth: 1, borderColor: "#cbd2d9", borderRadius: 10, height: 110,
           padding: 10, fontSize: 16, color: "black", textAlignVertical: "top" },
  button: { backgroundColor: "#006233", borderRadius: 10, padding: 14, alignItems: "center", marginVertical: 16 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  result: { backgroundColor: "white", borderRadius: 10, borderRightWidth: 5, borderRightColor: "#c1272d",
            minHeight: 60, padding: 14 },
  resultText: { fontSize: 24, color: "black", textAlign: "right" },
  speakButton: { borderWidth: 1, borderColor: "#006233", borderRadius: 10, padding: 12, alignItems: "center", marginTop: 12 },
  speakText: { color: "#006233", fontSize: 16 },
});
