import { TLink } from '../components/Transition.jsx'

export default function NotFound() {
  return (
    <section className="page-hero page-hero--center nf">
      <p className="kicker kicker--center">Lost between chapters</p>
      <h1 className="page-hero__t">
        This page <em>isn’t part of the story.</em>
      </h1>
      <TLink to="/" className="btn btn--gold">
        Back to Legacy <span aria-hidden="true">↗</span>
      </TLink>
    </section>
  )
}
