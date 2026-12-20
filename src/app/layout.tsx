import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "./globals.css";
export const metadata = {
  title: "Góc Ôn Tập | Lớp 11",
  description: "Luyện tập Sinh học, Vật lý và Hóa học lớp 11.",
};
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body style={{ ["--dino" as string]: `url(${base}/dino.webp)` }}>{children}</body>
    </html>
  );
}
