import { useEffect, useState } from 'react'
import { armFirstGesture, subscribe, toggle } from '../lib/sound.js'

/** Small round mute button (bottom-left): gold sound bars move while the soundtrack plays. */
export default function SoundButton() {
  const [s, setS] = useState({ enabled: true, playing: false })
  useEffect(() => subscribe(setS), [])
  useEffect(() => {
    // browsers only allow sound after the visitor interacts: start on their first click / tap / key press
    armFirstGesture()
  }, [])
  const on = s.playing
  return (
    <button
      type="button"
      className={`snd ${on ? 'is-on' : ''}`}
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Mute the soundtrack' : 'Play the soundtrack'}
      title={on ? 'Sound on. Click to mute' : 'Sound off. Click to play'}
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
