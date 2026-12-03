import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import CompareBar from "@/components/CompareBar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/lib/auth";

export const metadata: Metadata = {
  title: "정함 – 비교는 끝, 루틴은 정함",
  description: "얼굴 사진 한 장으로 10초 만에 피부 타입을 알아보고, 20대 남성 피부에 맞는 스킨케어 루틴을 하나로 정해드립니다.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "정함", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://jeongham.vercel.app"),
  openGraph: { title: "정함 – 비교는 끝, 루틴은 정함", description: "사진 한 장, 10초면 내 피부 타입. 맞는 루틴까지 정합니다.", locale: "ko_KR", type: "website" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen font-sans">
        <AuthProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CompareBar />
        </AuthProvider>
      </body>
    </html>
  );
}
