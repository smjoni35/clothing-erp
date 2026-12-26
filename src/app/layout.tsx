import "./globals.css";
export const metadata = { title: "Clothing Store" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className="bg-white text-slate-900">{children}</body></html>;
}
