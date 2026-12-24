import type { ReactNode } from 'react'
import { Avatar, characters } from '../characters'
import { useLang } from '../i18n'

// A short conversation between studio people, as speech bubbles. The first person to speak
// is on the left; anyone else on the right, like a chat.

export interface Line {
  who: string
  text: ReactNode
}

export function Dialogue({ lines }: { lines: Line[] }) {
  const { lang } = useLang()
  const first = lines[0]?.who
  return (
    <div className="not-prose my-6 space-y-3">
      {lines.map((line, i) => {
        const c = characters[line.who]
        const right = line.who !== first
        return (
          <div key={i} className={`flex items-end gap-2.5 ${right ? 'flex-row-reverse' : ''}`}>
            <Avatar who={line.who} size={40} />
            <div className={`max-w-[85%] sm:max-w-[75%] ${right ? 'text-right' : ''}`}>
              <p className="mb-1 px-1 text-xs">
                <span className="font-medium" style={{ color: c.color }}>
                  {c.name.split(' ')[0]}
                </span>
                <span className="text-stone-500">
                  {' '}
                  · {c.role[lang]} · {c.from[lang]}
                </span>
              </p>
              <div
                className={`rounded-2xl border px-4 py-2.5 text-left text-[0.9375rem] leading-relaxed text-stone-100 ${right ? 'rounded-br-md' : 'rounded-bl-md'}`}
                style={{ borderColor: `${c.color}55`, background: `${c.color}14` }}
              >
                {line.text}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
