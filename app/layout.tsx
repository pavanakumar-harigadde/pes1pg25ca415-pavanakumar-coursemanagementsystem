import type {Metadata} from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LearnSpace | Online Course Management",
  description: "Enroll in courses and track your learning progress.",
};

export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
