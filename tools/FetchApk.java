import java.io.*;
import java.net.*;
import javax.net.ssl.HttpsURLConnection;

// Runs only on a temporary Android device. Never log installation URLs.
public final class FetchApk {
    public static void main(String[] args) {
        try {
            BufferedReader input = new BufferedReader(new InputStreamReader(System.in, "UTF-8"));
            String endpoint = input.readLine();
            int limit = Integer.parseInt(input.readLine());
            URL url = new URL(endpoint);
            for (int hop = 0; hop < 6; hop++) {
                if (!"https".equals(url.getProtocol()) || url.getUserInfo() != null)
                    throw new IOException();
                HttpsURLConnection conn = (HttpsURLConnection) url.openConnection();
                conn.setInstanceFollowRedirects(false);
                conn.setConnectTimeout(20000);
                conn.setReadTimeout(60000);
                conn.setRequestProperty("Accept-Encoding", "identity");
                int code = 0;
                for (int attempt = 0; attempt < 7; attempt++) {
                    try {
                        InetAddress.getByName(url.getHost());
                        break;
                    } catch (UnknownHostException e) {
                        if (attempt == 6) throw e;
                        Thread.sleep(7000);
                    }
                }
                code = conn.getResponseCode();
                if (code >= 300 && code < 400) {
                    URL dest = new URL(url, conn.getHeaderField("Location"));
                    if (dest.toString().contains("_api_key")) throw new IOException();
                    url = dest;
                    conn.disconnect();
                    continue;
                }
                if (code != 200) {
                    System.err.println("HTTP " + code);
                    System.exit(2);
                }
                try (InputStream data = conn.getInputStream();
                     FileOutputStream output = new FileOutputStream("/data/local/tmp/nuda-download.apk")) {
                    int bytes = 0;
                    byte[] buf = new byte[65536];
                    for (int count; (count = data.read(buf)) != -1;) {
                        bytes += count;
                        if (bytes > limit) throw new IOException();
                        output.write(buf, 0, count);
                    }
                    if (bytes != limit) {
                        System.err.println("Unexpected APK size: " + bytes);
                        System.exit(3);
                    }
                }
                return;
            }
            throw new IOException();
        } catch (Exception err) {
            System.err.println(err.getClass().getSimpleName());
            System.exit(1);
        }
    }
}
