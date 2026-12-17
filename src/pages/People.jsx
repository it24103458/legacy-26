import { people } from '../config/people.js'
import { Reveal, PortraitFrame, SplitWords } from '../components/ui.jsx'
import { TLink } from '../components/Transition.jsx'
import { asset } from '../lib/asset.js'
import { registerLabel } from '../lib/registration.js'

/* LinkedIn and Instagram app icons (the coloured tile is the link's background, see .soc) */
const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
  </svg>
)
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="soc__line">
    <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="1" className="soc__dot" />
  </svg>
)

function Member({ m, i }) {
  const [first, ...rest] = (m.name || '').split(' ')
  return (
    <Reveal as="article" className={`mem ${i % 2 ? 'mem--low' : ''}`} delay={(i % 2) * 120}>
      <PortraitFrame person={m} index={i} large={i === 0} />
      <h3 className="mem__name">
        {m.name ? (
          <>
            <b>{first}</b> {rest.join(' ')}
          </>
        ) : (
          <>
            <b>To be</b> announced
          </>
        )}
      </h3>
      <p className="mem__role">{m.role}</p>
      {m.portfolio && <p className="mem__port">{m.portfolio}</p>}
      {(m.linkedin || m.instagram) && (
        <p className="mem__social">
          {m.linkedin && (
            <a className="soc soc--li" href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`}>
              <LinkedInIcon />
            </a>
          )}
          {m.instagram && (
            <a className="soc soc--ig" href={m.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on Instagram`}>
              <InstagramIcon />
            </a>
          )}
        </p>
      )}
    </Reveal>
  )
}

export default function People() {
  return (
    <>
      <section className="page-hero page-hero--center">
        <p className="page-hero__serif rv-load">
          The people behind <b>Legacy ’26</b>
        </p>
        <h1 className="page-hero__t page-hero__t--huge">
          <SplitWords text="Meet the" />
          <br />
          <em>
            <SplitWords text="people" />
          </em>
        </h1>
        <p className="page-hero__lead rv-load">
          You see the stage. You hear the applause. What you don’t always see are the people who carried a vision through the
          days when it was still just a dream.
        </p>
        <nav className="switch rv-load" aria-label="Jump to team">
          <TLink to="/people#eb">
            <span>01</span> Executive Board
          </TLink>
          <TLink to="/people#oc">
            <span>02</span> Organizing Committee
          </TLink>
        </nav>
      </section>

      {[
        ['eb', people.eb, '01 / The vision', 'Every unforgettable journey starts with someone daring to see what’s possible.'],
        ['oc', people.oc, '02 / The heart', 'Every message sent. Every detail checked. Every late-night fix no one knew about.'],
      ].map(([id, group, n, line]) => (
        <section className={`team team--${id}`} id={id} key={id} aria-labelledby={`${id}-t`}>
          <div className="wrap">
            <div className="team__head">
              <Reveal as="p" className="kicker">
                {n}
              </Reveal>
              <Reveal as="h2" className="team__t" id={`${id}-t`} delay={60}>
                {group.title.split(' ')[0]} <em>{group.title.split(' ').slice(1).join(' ')}</em>
              </Reveal>
              <Reveal as="p" className="team__line" delay={120}>
                {line}
              </Reveal>
            </div>
            {group.groups ? (
              // grouped by area: a heading per area, its people centred beneath
              group.groups.map((g, gi) => (
                <div className={`team__area ${g.lead ? 'team__area--lead' : ''} ${gi === 0 ? 'team__area--first' : ''}`} key={g.title}>
                  <Reveal as="h3" className="team__area-t">
                    <span>{g.title}</span>
                  </Reveal>
                  <div className="team__row">
                    {g.members.map((m, i) => (
                      <Member m={m.portfolio === g.title ? { ...m, portfolio: '' } : m} i={i} key={m.name} />
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="team__grid">
                {group.members.map((m, i) => (
                  <Member m={m} i={i} key={i} />
                ))}
              </div>
            )}
          </div>
        </section>
      ))}

      <section className="page-end">
        <img src={asset('/brand/legacy-logo2.webp')} alt="" loading="lazy" decoding="async" />
        <Reveal as="h2">
          Some names go on a programme. <em>Others stay in our hearts.</em>
        </Reveal>
        <TLink to="/register" className="btn btn--gold">
          {registerLabel('Be part of Legacy ’26')} <span aria-hidden="true">↗</span>
        </TLink>
      </section>
    </>
  )
}
