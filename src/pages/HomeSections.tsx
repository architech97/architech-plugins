import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MailFallback } from '../components/mailFallback'
import { CONTACT } from '../data/contact'
import { MarkDrawing } from '../components/blueprint/Blueprint'
import { AssistantShowcase, I3dShowcase, McpShowcase, SoftwareShowcase } from './HomeProducts'
import { RevitAddins } from './RevitRibbon'

export default function HomeSections() {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
    return () => cancelAnimationFrame(frame)
  }, [hash])
  return (
    <>
      <SoftwareShowcase />
      <I3dShowcase />
      <McpShowcase />
      <AssistantShowcase />
      <RevitAddins />

      <section className="ah-contact" data-continuity-bg="paper">
        <MarkDrawing />
        <div className="wrap ah-contact-grid">
          <h2>An architect who can also build the tools</h2>
          <div>
            <p>If your team needs someone who designs, documents, models, renders and automates, I would like to hear from you.</p>
            <div className="hero-cta">
              <a className="btn btn-primary" href={`mailto:${CONTACT.email}?subject=Project%20or%20role%20enquiry`}>Email me</a>
              <Link className="btn btn-ghost" to="/connect">Use the contact form</Link>
            </div>
            <MailFallback />
          </div>
        </div>
      </section>
    </>
  )
}
