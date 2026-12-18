import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Portfolio site. Bind to the network + allow any host so it's reachable over
// Tailscale MagicDNS while previewing (Vite 6 blocks unknown Host headers).
export default defineConfig({
  plugins: [react()],
  server: { port: 5190, host: true, allowedHosts: true },
});
