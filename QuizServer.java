import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;

public class QuizServer {

    private static final int PORT = 9000; // ✅ changed port

    public void startServer() throws Exception {

        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        server.createContext("/", exchange -> {
            String response = QuizLogic.getQuestion();
            exchange.sendResponseHeaders(200, response.length());
            exchange.getResponseBody().write(response.getBytes());
            exchange.close();
        });

        server.setExecutor(null);
        server.start();

        System.out.println("✅ Quiz Server started at http://localhost:" + PORT);
    }
}
