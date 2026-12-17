import { useCallback, useState } from 'react'
import { memories } from '../lib/memories.js'
import { Lightbox, SplitWords } from '../components/ui.jsx'
import { TLink } from '../components/Transition.jsx'
import { asset } from '../lib/asset.js'
import { registerLabel } from '../lib/registration.js'

export default function Memories() {
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  return (
    <>
      <section className="page-hero page-hero--center">
        <p className="page-hero__serif rv-load">
          From the archive · <b>Legacy ’25</b>
        </p>
        <h1 className="page-hero__t page-hero__t--huge">
          <SplitWords text="The night" />
          <br />
          <em>
            <SplitWords text="we remember" />
          </em>
        </h1>
        <p className="page-hero__lead rv-load">
          {memories.length} moments from last year’s ceremony: the walks to the stage, the hugs after, and the people who made
          it unforgettable. Tap any photo to open it.
        </p>
      </section>

      <section className="masonry-wrap" aria-label="Legacy ’25 photo archive">
        <div className="masonry">
          {memories.map((m, i) => (
            <button
              type="button"
              className="mz"
              key={m.id}
              style={{ aspectRatio: m.w / m.h, '--i': i % 6 }}
              onClick={() => setOpen(i)}
              aria-label={`Open photo ${i + 1} of ${memories.length}`}
            >
              <img src={m.thumb} alt="" loading="lazy" decoding="async" />
              <span className="mz__n">{String(i + 1).padStart(2, '0')}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="page-end">
        <img src={asset('/brand/legacy-logo2.webp')} alt="" loading="lazy" decoding="async" />
        <h2>
          Last year, they were in these photos. <em>This year, it could be you.</em>
        </h2>
        <TLink to="/register" className="btn btn--gold">
          {registerLabel('Reserve your place')} <span aria-hidden="true">↗</span>
        </TLink>
      </section>

      <Lightbox items={memories} index={open} onClose={close} onIndex={setOpen} />
    </>
  )
}
