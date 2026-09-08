import { css } from '../lib/css.js';
import { clic } from '../lib/a11y.js';

/**
 * L'en-tête d'une section repliable — le même partout.
 *
 * Trois écrans repliaient des sections, chacun avec son balisage. Mesuré :
 *
 * | | en-tête | chevron |
 * | --- | --- | --- |
 * | Fiche (9 sections) | 30–39 px | 26×26, dans une pastille |
 * | Guide (16 sections) | 47–65 px | 11×18, nu |
 * | Observations (3 catégories) | 46 px | 14×20, nu |
 *
 * Le même geste avait trois habillages, et le chevron du Guide — onze pixels de
 * large — ne disait pas qu'on pouvait déplier.
 *
 * ⚠️ **Ce qui est unifié : la GÉOMÉTRIE, pas les couleurs.** Chevron dans une
 * pastille de 26 px, même écart, même traitement du résumé. Les teintes restent
 * propres à chaque écran — les catégories d'observations portent les leurs, et
 * §5.8 veut qu'une couleur se juge devant son fond.
 *
 * ⚠️ **Le résumé tient sur UNE ligne, coupée si besoin.** Sans cela, replier ne
 * dégage pas de la place : ça cache l'information tout en gardant la hauteur
 * (§5.2 decies). Le Guide laissait le sien s'enrouler sur deux ou trois lignes.
 *
 * Composant d'affichage pur : tout vient de `s`.
 */
export default function SectionRepliable({ s }) {
  return (
    <div
      {...clic(s.onToggle, s.nom)}
      aria-expanded={s.ouvert ? 'true' : 'false'}
      data-section={s.cle}
      style={css(s.entete || 'display:flex;align-items:center;gap:10px;cursor:pointer;padding:2px 0;')}
    >
      <div style={{ flex: "1", minWidth: "0" }}>
        <div style={css(s.titreStyle)}>{s.titre}</div>
        {s.resume ? (
          <div
            style={css((s.resumeStyle || 'font-size:12px;color:#6B6580;font-weight:700;margin-top:3px;')
              + 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;')}
          >
            {s.resume}
          </div>
        ) : null}
      </div>
      <div
        style={css('flex:none;width:26px;height:26px;border-radius:9px;display:flex;'
          + 'align-items:center;justify-content:center;font-size:12px;'
          + (s.pastilleStyle || 'background:#F4F1FB;color:#6B6580;'))}
      >
        {s.chevron}
      </div>
    </div>
  );
}
