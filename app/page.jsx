import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import StoryScripts from './story-scripts'
export default function Home() {
  const source = readFileSync(join(process.cwd(), 'app', 'index.html'), 'utf8')
  const content = source.match(/<body>([\s\S]*)<\/body>/i)?.[1] ?? ''
  return <><div dangerouslySetInnerHTML={{ __html: content }} /><StoryScripts /></>
}
