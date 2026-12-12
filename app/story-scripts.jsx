'use client'

import { useEffect } from 'react'

export default function StoryScripts() {
  useEffect(() => {
    let cancelled = false
    const scripts = []
    async function load() {
      for (const src of ['/gsap.min.js', '/ScrollTrigger.min.js', '/story.js']) {
        if (cancelled) return
        const script = document.createElement('script')
        script.src = src
        scripts.push(script)
        await new Promise((resolve, reject) => {
          script.onload = resolve
          script.onerror = reject
          document.body.appendChild(script)
        })
      }
    }
    load().catch(console.error)
    return () => { cancelled = true; scripts.forEach(script => script.remove()) }
  }, [])
  return null
}
