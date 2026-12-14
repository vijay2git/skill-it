export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      <body
        className="min-h-full flex flex-col bg-obsidian text-parchment"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
