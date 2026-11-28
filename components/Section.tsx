import type { ReactNode } from 'react';

/** Section cadrée façon ArtCraft : bandeau collant numéroté ; data-hud = titre repris par le HUD de défilement. */
export default function Section(props: {
  id: string; num: string; titre: string; droite?: string; hud?: string; className?: string; children: ReactNode;
}) {
  const { id, num, titre, droite = '', hud = titre, className, children } = props;
  return (
    <section id={id} className={className} data-hud={hud}>
      <div className="frame">
        <div className="sh"><span className="lbl">{num} / {titre}</span><span className="lbl">{droite}</span></div>
        <div className="sb">{children}</div>
      </div>
    </section>
  );
}
