package ma.project;

import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

// the REST resource for the translation
// url : http://localhost:8080/darija-translator-service/api/translator
@Path("translator")
public class TranslatorResource {

    // this object talks with gemini
    private GeminiService geminiService = new GeminiService();

    public TranslatorResource() {
        super();
    }

    // just to test if the service works (no password needed)
    // GET http://localhost:8080/darija-translator-service/api/translator
    @GET
    @Produces(MediaType.TEXT_PLAIN)
    public String hello() {
        return "Darija Translator is running";
    }

    // the method asked in the project : we send an english text and we get the darija translation
    // POST http://localhost:8080/darija-translator-service/api/translator/translate
    // POST because the text is in the body, not in the url
    // only users with the role "user" (basic auth, otherwise 401)
    // UTF-8 to show the arabic letters correctly
    @POST
    @RolesAllowed("user")
    @Path("/translate")
    @Consumes(MediaType.TEXT_PLAIN)
    @Produces(MediaType.TEXT_PLAIN + ";charset=UTF-8")
    public String translate(String text) throws Exception {
        return geminiService.translate(text);
    }

    // bonus : the other direction, we send a darija text and we get the english translation
    // POST http://localhost:8080/darija-translator-service/api/translator/to-english
    @POST
    @RolesAllowed("user")
    @Path("/to-english")
    @Consumes(MediaType.TEXT_PLAIN)
    @Produces(MediaType.TEXT_PLAIN + ";charset=UTF-8")
    public String translateToEnglish(String text) throws Exception {
        return geminiService.translateToEnglish(text);
    }
}
