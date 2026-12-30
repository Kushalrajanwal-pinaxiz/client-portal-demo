import './globals.css';
export const metadata = { title: 'Client portal demo' };
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="badge">Demo with test data</div>
        <main>{children}</main>
      </body>
    </html>
  );
}
