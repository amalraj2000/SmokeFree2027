import type { Metadata, Viewport } from "next";
import "./globals.css";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

export const metadata: Metadata = {
  title: "SmokeFree 2027",
  description: "Track your smoke-free streak, money saved and health recovery. Works offline.",
  applicationName: "SmokeFree",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "SmokeFree" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
  // Older iOS versions only understand the prefixed tag.
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#06140f",
};

// Runs before first paint: applies the saved theme (no flash) and catches
// Android's install event, which can fire before React has mounted.
const boot = `
try {
  var d = JSON.parse(localStorage.getItem("smokefree-2027:v1") || "null");
  if (d && d.theme === "light") document.documentElement.classList.add("light");
} catch (e) {}
window.addEventListener("beforeinstallprompt", function (e) {
  e.preventDefault();
  window.__installPrompt = e;
  window.dispatchEvent(new Event("installready"));
});
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
