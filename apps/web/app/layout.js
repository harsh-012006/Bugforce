import './globals.css';

export const metadata = {
  title: 'BugForge',
  description: 'A project-management dashboard for production-style incident assessment.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}