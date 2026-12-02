import { EB_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

// Fonts are downloaded at build time and served from the site itself (no request to Google,
// no render-blocking stylesheet); globals.css reads them through these variables
const serif = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-eb-garamond" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const metadata = {
  title: "BookBridge",
  description: "Book recommendations that fit your taste - and where to borrow them nearby.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`h-full antialiased ${serif.variable} ${sans.variable}`}>
     <body className="min-h-full flex flex-col" suppressHydrationWarning>{children}</body>
    </html>
  );
}
