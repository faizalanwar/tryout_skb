package id.skbcpns2026.prakom;

import android.content.Context;
import android.content.res.AssetManager;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Enumeration;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "LanServer")
public class LanServerPlugin extends Plugin {
    private static final int DEFAULT_PORT = 8080;
    private static final String ASSET_PREFIX = "public/bank/";

    private ServerSocket serverSocket;
    private ExecutorService executor;
    private volatile boolean running = false;
    private int activePort = DEFAULT_PORT;

    @PluginMethod
    public void start(PluginCall call) {
        if (running && serverSocket != null && !serverSocket.isClosed()) {
            call.resolve(buildStatus());
            return;
        }
        int requestedPort = call.getInt("port", DEFAULT_PORT);
        try {
            ServerSocket sock = null;
            int chosenPort = requestedPort;
            for (int p = requestedPort; p < requestedPort + 10; p++) {
                try {
                    sock = new ServerSocket(p);
                    chosenPort = p;
                    break;
                } catch (IOException ignored) {
                    // try next port
                }
            }
            if (sock == null) {
                call.reject("Tidak bisa membuka port server lokal (" + requestedPort + "-" + (requestedPort + 9) + ")");
                return;
            }
            serverSocket = sock;
            activePort = chosenPort;
            running = true;
            executor = Executors.newCachedThreadPool();
            executor.submit(this::acceptLoop);
            call.resolve(buildStatus());
        } catch (Exception e) {
            running = false;
            call.reject("Gagal menjalankan server LAN: " + e.getMessage());
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopServerInternal();
        call.resolve(buildStatus());
    }

    @PluginMethod
    public void status(PluginCall call) {
        call.resolve(buildStatus());
    }

    @Override
    protected void handleOnDestroy() {
        stopServerInternal();
        super.handleOnDestroy();
    }

    private void stopServerInternal() {
        running = false;
        if (serverSocket != null) {
            try {
                serverSocket.close();
            } catch (IOException ignored) {
            }
            serverSocket = null;
        }
        if (executor != null) {
            executor.shutdownNow();
            executor = null;
        }
    }

    private void acceptLoop() {
        while (running && serverSocket != null && !serverSocket.isClosed()) {
            try {
                final Socket client = serverSocket.accept();
                if (executor != null && !executor.isShutdown()) {
                    executor.submit(() -> handleClient(client));
                } else {
                    client.close();
                }
            } catch (IOException e) {
                if (!running) break;
            }
        }
    }

    private void handleClient(Socket client) {
        try {
            client.setSoTimeout(5000);
            InputStream in = new BufferedInputStream(client.getInputStream());
            OutputStream out = client.getOutputStream();

            String requestLine = readLine(in);
            if (requestLine == null || requestLine.isEmpty()) return;

            // Consume headers
            String line;
            while ((line = readLine(in)) != null && !line.isEmpty()) {
                // skip
            }

            String[] parts = requestLine.split(" ");
            if (parts.length < 2) {
                sendText(out, 400, "Bad Request", "text/plain; charset=utf-8", "Bad Request");
                return;
            }

            String method = parts[0];
            if (!"GET".equalsIgnoreCase(method) && !"HEAD".equalsIgnoreCase(method)) {
                sendText(out, 405, "Method Not Allowed", "text/plain; charset=utf-8", "Method Not Allowed");
                return;
            }

            String rawPath = parts[1].split("\\?", 2)[0];
            String path = URLDecoder.decode(rawPath, "UTF-8");

            if ("/".equals(path) || "/index.html".equals(path) || "/cbt".equals(path)) {
                byte[] html = readAsset("public/cbt.html");
                if (html == null) {
                    sendText(out, 404, "Not Found", "text/plain; charset=utf-8", "cbt.html not found");
                    return;
                }
                sendBytes(out, 200, "OK", "text/html; charset=utf-8", html, "HEAD".equalsIgnoreCase(method));
                return;
            }

            if (path.startsWith("/bank/")) {
                String rel = path.substring("/bank/".length());
                if (rel.contains("..") || rel.contains("\\") || rel.startsWith("/")) {
                    sendText(out, 403, "Forbidden", "text/plain; charset=utf-8", "Forbidden");
                    return;
                }
                byte[] data = readAsset(ASSET_PREFIX + rel);
                if (data == null) {
                    sendText(out, 404, "Not Found", "application/json; charset=utf-8", "{\"error\":\"Not found\"}");
                    return;
                }
                String ct = rel.endsWith(".json") ? "application/json; charset=utf-8" : "application/octet-stream";
                sendBytes(out, 200, "OK", ct, data, "HEAD".equalsIgnoreCase(method));
                return;
            }

            if ("/api/ping".equals(path)) {
                sendText(out, 200, "OK", "application/json; charset=utf-8", "{\"ok\":true,\"app\":\"SKB Prakom 2026\"}");
                return;
            }

            sendText(out, 404, "Not Found", "text/plain; charset=utf-8", "Not Found");
        } catch (Exception ignored) {
        } finally {
            try {
                client.close();
            } catch (IOException ignored) {
            }
        }
    }

    private byte[] readAsset(String assetPath) {
        AssetManager am = getContext().getAssets();
        try (InputStream is = am.open(assetPath);
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = is.read(buf)) != -1) {
                bos.write(buf, 0, n);
            }
            return bos.toByteArray();
        } catch (IOException e) {
            return null;
        }
    }

    private String readLine(InputStream in) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        int b;
        while ((b = in.read()) != -1) {
            if (b == '\n') break;
            if (b != '\r') bos.write(b);
            if (bos.size() > 8192) break;
        }
        if (b == -1 && bos.size() == 0) return null;
        return new String(bos.toByteArray(), StandardCharsets.UTF_8);
    }

    private void sendText(OutputStream out, int code, String status, String contentType, String body) throws IOException {
        sendBytes(out, code, status, contentType, body.getBytes(StandardCharsets.UTF_8), false);
    }

    private void sendBytes(OutputStream out, int code, String status, String contentType, byte[] body, boolean headOnly) throws IOException {
        String headers = "HTTP/1.1 " + code + " " + status + "\r\n"
                + "Content-Type: " + contentType + "\r\n"
                + "Content-Length: " + body.length + "\r\n"
                + "Cache-Control: no-store\r\n"
                + "Connection: close\r\n\r\n";
        out.write(headers.getBytes(StandardCharsets.US_ASCII));
        if (!headOnly) {
            out.write(body);
        }
        out.flush();
    }

    private JSObject buildStatus() {
        JSObject res = new JSObject();
        res.put("running", running);
        res.put("port", activePort);
        List<String> ips = getLocalIpv4Addresses();
        JSArray urls = new JSArray();
        for (String ip : ips) {
            urls.put("http://" + ip + ":" + activePort);
        }
        res.put("urls", urls);
        res.put("primaryUrl", ips.isEmpty() ? null : "http://" + ips.get(0) + ":" + activePort);
        return res;
    }

    private List<String> getLocalIpv4Addresses() {
        List<String> ips = new ArrayList<>();
        try {
            // Prefer Wi-Fi IP if connected
            WifiManager wm = (WifiManager) getContext().getApplicationContext().getSystemService(Context.WIFI_SERVICE);
            if (wm != null) {
                WifiInfo wi = wm.getConnectionInfo();
                if (wi != null) {
                    int ipInt = wi.getIpAddress();
                    if (ipInt != 0) {
                        String wifiIp = String.format(
                                "%d.%d.%d.%d",
                                (ipInt & 0xff),
                                (ipInt >> 8 & 0xff),
                                (ipInt >> 16 & 0xff),
                                (ipInt >> 24 & 0xff)
                        );
                        if (!"0.0.0.0".equals(wifiIp)) ips.add(wifiIp);
                    }
                }
            }
        } catch (Exception ignored) {
        }
        try {
            Enumeration<NetworkInterface> interfaces = NetworkInterface.getNetworkInterfaces();
            for (NetworkInterface ni : Collections.list(interfaces)) {
                if (ni.isLoopback() || !ni.isUp()) continue;
                String name = ni.getName() == null ? "" : ni.getName().toLowerCase();
                // Skip cellular, VPN, and dummy interfaces (unreachable from LAN)
                if (name.startsWith("ccmni") || name.startsWith("rmnet") || name.startsWith("pdp")
                        || name.startsWith("wwan") || name.startsWith("tun") || name.startsWith("ppp")
                        || name.startsWith("dummy") || name.startsWith("clat") || name.startsWith("v4-")) {
                    continue;
                }
                for (InetAddress addr : Collections.list(ni.getInetAddresses())) {
                    if (addr instanceof Inet4Address && !addr.isLoopbackAddress()) {
                        String ip = addr.getHostAddress();
                        if (ip != null && !ips.contains(ip)) {
                            // Put Wi-Fi / hotspot interfaces ahead of others
                            if (name.startsWith("wlan") || name.startsWith("ap") || name.startsWith("swlan")) {
                                ips.add(0, ip);
                            } else {
                                ips.add(ip);
                            }
                        }
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return ips;
    }
}
