import Icon from "./Icon";

export default function CtaBand({
  kicker = "شروع همکاری",
  title,
  desc,
  primary = { label: "درخواست دمو", href: "/#demo" },
  secondary,
}) {
  return (
    <section className="pub-section cta-band-section">
      <div className="wrap">
        <div className="cta-band spot" data-in>
          <div className="cta-band-glow" aria-hidden="true" />
          <div className="cta-band-copy">
            <span className="kicker">{kicker}</span>
            <h2>{title}</h2>
            <p>{desc}</p>
          </div>
          <div className="cta-band-actions">
            <a className="btn primary" href={primary.href}>
              {primary.label} <Icon name="arrow" size={18} />
            </a>
            {secondary && (
              <a className="btn line" href={secondary.href}>{secondary.label}</a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
