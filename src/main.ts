import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/plus-jakarta-sans/wght-italic.css";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import { KlavyeApp } from "./app";

function dismissBootCurtain(): void {
  const curtain = document.getElementById("boot-curtain");
  if (!curtain) return;
  curtain.dataset.ready = "true";
  window.setTimeout(() => {
    curtain.remove();
  }, 220);
}

async function bootstrap(): Promise<void> {
  const mount = document.getElementById("app");
  if (!mount) return;
  const app = new KlavyeApp(mount);
  await app.init();
  dismissBootCurtain();
}

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const swUrl = `${import.meta.env.BASE_URL || "./"}sw.js`;
    navigator.serviceWorker.register(swUrl).catch(() => {
      // Service Worker unavailable in restricted context
    });
  });
}

void bootstrap();
