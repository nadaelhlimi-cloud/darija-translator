package ma.project;

import jakarta.json.Json;
import jakarta.json.JsonObject;
import jakarta.json.JsonReader;

import java.io.InputStream;
import java.io.StringReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Properties;

// this class sends the text to gemini (the LLM of google) and gets the translation
// the api key is in C:\dev\wildfly-42.0.0.Final\standalone\configuration\gemini.properties
// i didn't put it in the project so it won't be on github
public class GeminiService {

    // the url of the gemini api
    private static final String URL = "https://generativelanguage.googleapis.com/v1beta/models/";

    // english -> darija
    public String translate(String text) throws Exception {
        // the prompt = what we ask the LLM to do
        // i added some examples so it writes real darija and not standard arabic
        String prompt = "Translate the following English text into Moroccan Darija "
                + "(the Arabic spoken every day in Morocco, written in Arabic script, not Fusha). "
                + "Answer with the translation only.\n"
                + "Examples:\n"
                + "How are you? -> كيداير؟\n"
                + "I want to eat now. -> بغيت ناكل دابا.\n"
                + "Thank you very much. -> شكرا بزاف.\n\n"
                + "Text: " + text;
        return askGemini(prompt);
    }

    // darija -> english (bonus)
    public String translateToEnglish(String text) throws Exception {
        // the darija text can be written in arabic letters or in latin letters (like "kidayr")
        String prompt = "Translate the following Moroccan Darija text into English. "
                + "The text can be written in Arabic script or in Latin letters. "
                + "Answer with the translation only.\n"
                + "Examples:\n"
                + "كيداير؟ -> How are you?\n"
                + "bghit nakol daba -> I want to eat now.\n"
                + "شكرا بزاف -> Thank you very much.\n\n"
                + "Text: " + text;
        return askGemini(prompt);
    }

    // sends the prompt to gemini and returns the answer
    private String askGemini(String prompt) throws Exception {
        // 1. the json we send to gemini : {"contents":[{"parts":[{"text":"..."}]}]}
        JsonObject body = Json.createObjectBuilder()
                .add("contents", Json.createArrayBuilder()
                        .add(Json.createObjectBuilder()
                                .add("parts", Json.createArrayBuilder()
                                        .add(Json.createObjectBuilder().add("text", prompt)))))
                .build();

        // 2. the http POST request to gemini, the key goes in the header x-goog-api-key
        Properties config = loadConfig();
        HttpRequest request = HttpRequest.newBuilder(URI.create(URL + config.getProperty("gemini.model") + ":generateContent"))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", config.getProperty("gemini.api.key"))
                .POST(HttpRequest.BodyPublishers.ofString(body.toString()))
                .build();

        HttpResponse<String> response = HttpClient.newHttpClient()
                .send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() != 200) {
            throw new Exception("Gemini error " + response.statusCode() + " : " + response.body());
        }

        // 3. we read the json response and take the translation
        // it is in candidates[0].content.parts[0].text
        try (JsonReader reader = Json.createReader(new StringReader(response.body()))) {
            return reader.readObject()
                    .getJsonArray("candidates").getJsonObject(0)
                    .getJsonObject("content")
                    .getJsonArray("parts").getJsonObject(0)
                    .getString("text").trim();
        }
    }

    // reads the file gemini.properties (the key + the model name)
    // with the embedded container (bootable jar) we give the path with : java -Dgemini.config=... -jar ...
    private Properties loadConfig() throws Exception {
        Path file = Path.of(System.getProperty("jboss.server.config.dir"), "gemini.properties");
        if (System.getProperty("gemini.config") != null) {
            file = Path.of(System.getProperty("gemini.config"));
        }
        Properties properties = new Properties();
        try (InputStream in = Files.newInputStream(file)) {
            properties.load(in);
        }
        return properties;
    }
}
