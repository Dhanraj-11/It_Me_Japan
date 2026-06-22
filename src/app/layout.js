import "./globals.css";

export const metadata = {
  title: "My Japan Dream",
  description: "Japan dream portfolio website",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}