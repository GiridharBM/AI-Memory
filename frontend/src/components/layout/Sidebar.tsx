import { navigate, useRoute } from '../../lib/router'

interface NavItem {
  label: string
  path: string
}

interface NavGroup {
  heading: string
  items: NavItem[]
}

const GROUPS: NavGroup[] = [
  {
    heading: 'Workspace',
    items: [
      { label: 'Shelf', path: '/dashboard' },
      { label: 'Ask PAM', path: '/ask' },
      { label: 'Conversations', path: '/conversations' },
      { label: 'Search', path: '/search' },
      { label: 'Memories', path: '/memories' },
      { label: 'Memory Review', path: '/memory-review' },
      { label: 'Ingest', path: '/ingest' },
      { label: 'Generate', path: '/generate' },
      { label: 'Library', path: '/library' },
      { label: 'Mind Map', path: '/mindmap' },
    ],
  },
  {
    heading: 'Intelligence',
    items: [
      { label: 'Evaluation', path: '/evaluation' },
      { label: 'Retrieval', path: '/retrieval' },
      { label: 'Activity', path: '/activity' },
    ],
  },
  {
    heading: 'System',
    items: [
      { label: 'Diagnostics', path: '/diagnostics' },
      { label: 'Configuration', path: '/configuration' },
      { label: 'Storage', path: '/storage' },
    ],
  },
]

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const route = useRoute()
  const active = route.segments[0] ?? 'dashboard'

  const go = (path: string) => {
    navigate(path)
    onNavigate?.()
  }

  return (
    <nav
      aria-label="Primary"
      className="flex h-full w-60 shrink-0 flex-col bg-surface max-lg:w-52"
    >
      <div className="px-5 py-5">
        <div className="flex items-center gap-2.5">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8 shrink-0">
            <rect x="2" y="4" width="5" height="16" rx="1" fill="#a63a2b" />
            <rect x="8" y="2" width="6" height="18" rx="1" fill="#24406f" stroke="#7385a8" strokeWidth=".6" />
            <path d="m15.4 5.6 4-1 3.6 14-4 1z" fill="#d8a437" />
          </svg>
          <div className="min-w-0">
            <p className="font-display text-xl font-bold text-text">PAM</p>
            <p className="truncate text-xs text-text-faint">Personal AI Memory</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {GROUPS.map((group) => (
          <div key={group.heading} className="mb-5 last:mb-0">
            <h2 className="px-2 pb-2 text-sm font-medium text-text-muted">
              {group.heading}
            </h2>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = active === item.path.slice(1)
                return (
                  <li key={item.path}>
                    <a
                      href={`#${item.path}`}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(event) => {
                        event.preventDefault()
                        go(item.path)
                      }}
                      className={`relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
                        isActive
                          ? 'bg-text font-semibold text-surface'
                          : 'text-text-muted hover:bg-elevated/60 hover:text-text'
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-3">
        <a
          href="#/settings"
          onClick={(event) => {
            event.preventDefault()
            go('/configuration')
          }}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-text-muted transition-colors hover:bg-elevated/60 hover:text-text"
        >
          Settings
        </a>
      </div>
    </nav>
  )
}
