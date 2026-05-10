import "./globals.css";

export const metadata = {
  title: "カラオケ記録",
  description: "採点・歌リスト・過去の得点をまとめて管理",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ja">
      <body className="min-h-screen antialiased bg-sky-50 text-slate-800">
        {children}
      </body>
    </html>
  );
}
