import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import { resolveLink, type Page } from '../content'
import { Link } from '../router'
import { characters } from '../characters'
import { widgets } from '../widgets'
import { Dialogue, type Line } from './Dialogue'
import { SqlBlock } from './SqlBlock'

// Renders a lesson README. SQL blocks become runnable; links to other lessons stay on the site,
// other relative links open on GitHub; images next to the README are served by the site;
// headings get the same ids GitHub gives them, so "#section" links work in both places.

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement(node)) return textOf((node.props as { children?: ReactNode }).children)
  return ''
}

// GitHub's rule: lowercase, drop punctuation and emoji, spaces become hyphens.
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-')

function heading(Tag: 'h1' | 'h2' | 'h3') {
  return ({ children }: { children?: ReactNode }) => <Tag id={slug(textOf(children))}>{children}</Tag>
}

/** A paragraph "**Hana:** text" spoken by a known character, or null. */
function dialogueLine(node: ReactNode): Line | null {
  if (!isValidElement(node) || node.type !== 'p') return null
  const parts = Children.toArray((node.props as { children?: ReactNode }).children)
  const first = parts[0]
  if (!isValidElement(first) || first.type !== 'strong') return null
  const label = textOf(first).trim()
  const who = label.replace(/:$/, '')
  if (!label.endsWith(':') || !characters[who]) return null
  const rest = parts.slice(1)
  if (typeof rest[0] === 'string') rest[0] = rest[0].replace(/^\s+/, '')
  return { who, text: rest }
}

export function Lesson({ markdown, page }: { markdown: string; page: Page }) {
  return (
    <article className="lesson">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        // Lessons are our own files in this repository, so their HTML (<details>) is trusted.
        rehypePlugins={[rehypeRaw]}
        components={{
          h1: heading('h1'),
          h2: heading('h2'),
          h3: heading('h3'),
          pre({ children }) {
            const child = Children.only(children) as ReactElement<{ className?: string; children?: ReactNode }>
            const lang = child.props.className?.replace('language-', '')
            const code = textOf(child.props.children)
            if (lang === 'sql') return <SqlBlock code={code} />
            return (
              <pre className="code-block" data-lang={lang}>
                {child}
              </pre>
            )
          },
          a({ href = '', children }) {
            if (href.startsWith('#')) return <a href={href}>{children}</a>
            if (/^[a-z]+:/i.test(href))
              return (
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              )
            const target = resolveLink(page.dir, href)
            if (target.internal) return <Link href={target.url}>{children}</Link>
            return (
              <a href={target.url} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            )
          },
          img({ src = '', alt = '' }) {
            const url = page.images[src] ?? src
            return <img src={url} alt={alt} loading="lazy" className="lesson-figure" />
          },
          div({ children, node, ...props }) {
            // <div data-widget="name"> wraps plain Markdown for GitHub; here it becomes the widget.
            const name = (props as Record<string, unknown>)['data-widget']
            const Widget = typeof name === 'string' ? widgets[name] : undefined
            if (Widget) return <Widget page={page} node={node}>{children}</Widget>
            return <div>{children}</div>
          },
          blockquote({ children }) {
            // A quote made only of "**Name:** text" lines is a conversation between studio people.
            const paragraphs = Children.toArray(children).filter(isValidElement)
            const lines = paragraphs.map(dialogueLine)
            if (lines.length > 0 && lines.every(Boolean)) return <Dialogue lines={lines as Line[]} />
            return <blockquote>{children}</blockquote>
          },
          table({ children }) {
            return (
              <div className="table-wrap">
                <table>{children}</table>
              </div>
            )
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  )
}
