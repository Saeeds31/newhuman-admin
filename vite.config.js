import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "path";
import fs from "fs";

function localLearningBridgePlugin() {
  const localFile = "C:/Users/Hamid/Desktop/local-learning-events.json";
  return {
    name: "local-learning-bridge",
    configureServer(server) {
      server.middlewares.use("/__local-learning-events", (req, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        let events = [];
        if (fs.existsSync(localFile)) {
          try {
            events = JSON.parse(fs.readFileSync(localFile, "utf8")) || [];
          } catch {
            events = [];
          }
        }
        res.end(JSON.stringify({ success: true, events }));
      });
    },
  };
}

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [vue(), localLearningBridgePlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
