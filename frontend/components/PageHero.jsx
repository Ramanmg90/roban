import Icon from "./Icon";
import { HOME_HREF } from "./site";

export default function PageHero({ kicker, title, lead, points = [], actions, art, crumb }) {
  return (
    <section className="subhero">
      <div className="subhero-bg" aria-hidden="true">
        <span className="subhero-grid" />
        <span className="subhero-glow subhero-glow-a" />
        <span className="subhero-glow subhero-glow-b" />
      </div>
      <div className="wrap subhero-in">
        <div className="subhero-copy">
          <nav className="crumbs" aria-label="مسیر صفحه">
            <a href={HOME_HREF}>خانه</a>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{crumb}</span>
          </nav>
          <span className="kicker">{kicker}</span>
          <h1>{title}</h1>
          <p className="subhero-lead">{lead}</p>
          {actions && <div className="subhero-actions">{actions}</div>}
          {points.length > 0 && (
            <ul className="subhero-points">
              {points.map((point) => (
                <li key={point}><Icon name="check" size={15} />{point}</li>
              ))}
            </ul>
          )}
        </div>
        {art && <div className="subhero-art">{art}</div>}
      </div>
    </section>
  );
}
