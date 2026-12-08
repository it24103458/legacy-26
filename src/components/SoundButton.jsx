import { useEffect, useState } from 'react'
import { armFirstGesture, subscribe, toggle } from '../lib/sound.js'

/** Small round mute button (bottom-left): gold sound bars move while the soundtrack plays. */
export default function SoundButton() {
  const [s, setS] = useState({ enabled: true, playing: false })
  useEffect(() => subscribe(setS), [])
  useEffect(() => {
    // when the opening loader doesn't play, start on the first click / tap
    if (!document.documentElement.classList.contains('is-loading')) armFirstGesture()
  }, [])
  const on = s.playing
  return (
    <button
      type="button"
      className={`snd ${on ? 'is-on' : ''}`}
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Mute the soundtrack' : 'Play the soundtrack'}
      title={on ? 'Sound on — click to mute' : 'Sound off — click to play'}
    >
      <span className="snd__bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="snd__t" aria-hidden="true">
        {on ? 'Sound on' : 'Sound off'}
      </span>
    </button>
  )
}
