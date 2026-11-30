import { useEffect, useState } from 'react'

type Health = {
  status: string
  service: string
}

type Connection = 'checking' | 'connected' | 'offline'

export default function App() {
  const [connection, setConnection] = useState<Connection>('checking')

  useEffect(() => {
    const controller = new AbortController()

    async function checkBackend() {
      try {
        const response = await fetch('/api/health', { signal: controller.signal })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const health: Health = await response.json()
        setConnection(health.status === 'UP' ? 'connected' : 'offline')
      } catch (error) {
        if (!controller.signal.aborted) setConnection('offline')
      }
    }

    void checkBackend()
    return () => controller.abort()
  }, [])

  const stateText = {
    checking: 'Checking backend connection…',
    connected: 'Backend connected',
    offline: 'Backend unavailable — start Spring Boot on port 8080',
  }[connection]

  return (
    <div className="page">
      <header className="header">
        <div className="logo-mark" aria-hidden="true">OL</div>
        <div className="brand">Opportunity <span>Lab</span></div>
        <div className="header-right">Full-stack starter</div>
      </header>

      <main className="container">
        <div className="eyebrow"><span className="eyebrow-dot" /> BUILDING SOMETHING USEFUL</div>
        <h1>Ideas start with<br /><em>real problems.</em></h1>
        <p className="subtitle">
          A place to collect problems, explore evidence, and discover better opportunities.
          This is the starting point — the first feature is yours to build.
        </p>

        <section className="panel" aria-label="Project status">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">YOUR WORKSPACE</div>
              <h2>Ready for the first feature</h2>
            </div>
            <span className="starter-tag">Starter project</span>
          </div>
          <p>React and Spring Boot are configured. The Problem Journal has not been implemented yet.</p>
          <div className="status-row">
            <span className={`status-dot ${connection}`} aria-hidden="true" />
            <span role="status">{stateText}</span>
          </div>
        </section>

        <div className="notes">
          <article>
            <span className="number">01</span>
            <h3>Observe</h3>
            <p>Notice everyday problems that might be worth solving.</p>
          </article>
          <article>
            <span className="number">02</span>
            <h3>Understand</h3>
            <p>Collect evidence before deciding what to build.</p>
          </article>
          <article>
            <span className="number">03</span>
            <h3>Validate</h3>
            <p>Test assumptions and keep learning from real users.</p>
          </article>
        </div>
      </main>
      <footer>Opportunity Lab · React + Spring Boot</footer>
    </div>
  )
}
