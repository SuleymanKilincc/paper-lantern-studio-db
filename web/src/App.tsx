import { AppendixPage, DayPage } from './components/DayPage'
import { Home } from './components/Home'
import { Layout } from './components/Layout'
import { usePath } from './router'

export function App() {
  const path = usePath()
  const day = path.match(/^\/day\/(\d+)\/?$/)
  const appendix = path.match(/^\/appendix\/([a-z])\/?$/)

  return (
    <Layout>
      {day ? <DayPage key={day[1]} n={Number(day[1])} /> : appendix ? <AppendixPage id={appendix[1]} /> : <Home />}
    </Layout>
  )
}
