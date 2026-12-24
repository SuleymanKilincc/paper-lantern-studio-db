import { useLang } from '../i18n'
import { useRunner } from '../runner'
import { ResultView } from './ResultView'
import { SqlCode } from './SqlCode'

// One SQL step of a lesson. The first line "-- file: NAME.sql" names the file it comes from;
// it is shown as a label instead of as code, and is the key the result is stored under.

export function SqlBlock({ code }: { code: string }) {
  const { t } = useLang()
  const runner = useRunner()

  const marker = code.match(/^-- file: (\S+)\n/)
  const file = marker?.[1]
  const body = (marker ? code.slice(marker[0].length) : code).replace(/\n$/, '')
  const key = file ?? body
  const outcome = runner?.outcomes[key]
  const busy = runner?.running === key

  return (
    <div className="not-prose my-5 overflow-hidden rounded-xl border border-white/10 bg-[#14110e]">
      {file && <div className="border-b border-white/[0.06] px-4 py-2 font-mono text-xs text-stone-500">{file}</div>}
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[0.8125rem] leading-relaxed">
        <code>
          <SqlCode code={body} />
        </code>
      </pre>
      {runner && (
        <div className="flex items-center gap-3 border-t border-white/[0.06] px-3 py-2">
          <button
            onClick={() => runner.run(key, body)}
            disabled={runner.running !== null}
            className="inline-flex items-center gap-1.5 rounded-lg bg-lantern-400 px-3 py-1.5 text-xs font-medium text-stone-950 transition-colors hover:bg-lantern-300 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lantern-300/60"
          >
            <span aria-hidden>▶</span> {busy ? t.running : t.run}
          </button>
          {busy && runner.starting && <span className="text-xs text-stone-400">{t.starting}</span>}
        </div>
      )}
      {outcome && <ResultView outcome={outcome} />}
    </div>
  )
}
