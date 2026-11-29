package ma.project;

import jakarta.ws.rs.ApplicationPath;
import jakarta.ws.rs.core.Application;

// this class activates jakarta REST
// all the urls of my service start with /api
@ApplicationPath("api")
public class RestApiApplication extends Application {
}
