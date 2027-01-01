import PublicHeader from "./PublicHeader";
import PublicFooter from "./PublicFooter";
import RevealOnScroll from "./RevealOnScroll";

export default function PublicShell({ active = "", children }) {
  return (
    <div className="page public-page">
      <div className="grain" aria-hidden="true" />
      <PublicHeader active={active} />
      <main>{children}</main>
      <PublicFooter />
      <RevealOnScroll />
    </div>
  );
}
