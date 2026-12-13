import Nav from '@/components/Nav';
import { Footer } from '@/components/Sections';

// Public, free section: no sign-in needed (middleware only guards /app).
export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main>{children}</main>
      <Footer />
    </>
  );
}
