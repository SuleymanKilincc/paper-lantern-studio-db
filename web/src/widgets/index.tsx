import type { ComponentType, ReactNode } from 'react'
import type { ExtraProps } from 'react-markdown'
import type { Page } from '../content'
import { Cardinality } from './Cardinality'
import { Checks } from './Checks'
import { CourseMap } from './CourseMap'
import { Dikw } from './Dikw'
import { ExcelVsDb } from './ExcelVsDb'
import { FdClosure } from './FdClosure'
import { Junction } from './Junction'
import { OnDelete } from './OnDelete'
import { Quiz } from './Quiz'
import { SectorCards } from './SectorCards'
import { Timeline } from './Timeline'
import { TwoSessions } from './TwoSessions'

// In a README, a block wrapped like
//
//   <div data-widget="dikw">
//
//   …plain Markdown that reads fine on GitHub…
//
//   </div>
//
// is shown as the interactive widget on the website; GitHub shows the plain Markdown inside.
// The names below are the values allowed in data-widget.

export const widgets: Record<string, ComponentType<{ page: Page; children?: ReactNode } & ExtraProps>> = {
  dikw: Dikw,
  'excel-vs-db': ExcelVsDb,
  sectors: SectorCards,
  timeline: Timeline,
  'course-map': CourseMap,
  quiz: Quiz,
  checks: Checks,
  cardinality: Cardinality,
  junction: Junction,
  'on-delete': OnDelete,
  'fd-closure': FdClosure,
  'two-sessions': TwoSessions,
}
