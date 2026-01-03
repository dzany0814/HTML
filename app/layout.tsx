import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./Providers";

export const metadata: Metadata = {
  title: "亚马逊卖家资讯站 - Amazon Seller Hub",
  description: "专业的亚马逊卖家资讯、运营技巧、选品工具和利润计算器",
  keywords: "亚马逊,Amazon,跨境电商,选品,FBA,运营,卖家工具",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Providers>
          <div id="root">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
