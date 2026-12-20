import { Link } from 'react-router-dom'

const actions = [
  {
    to: '/report/lost',
    label: 'Report Lost Item',
    description: "Submit a report for an item you've lost on campus.",
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'text-red-500',
    border: 'hover:border-red-300',
  },
  {
    to: '/report/found',
    label: 'Report Found Item',
    description: "Let others know you've found something on campus.",
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'text-green-500',
    border: 'hover:border-green-300',
  },
  {
    to: '/matches',
    label: 'Find My Matches',
    description: 'Already submitted a report? Enter your report ID to see possible matches.',
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
          d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
      </svg>
    ),
    color: 'text-blue-500',
    border: 'hover:border-blue-300',
  },
]

export default function Home() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-14">
      {/* Hero */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Welcome to <span className="text-blue-600">FindIt</span>
        </h1>
        <p className="text-gray-500 text-base max-w-xl mx-auto leading-relaxed">
          FindIt helps university students recover lost belongings. Submit a report
          for an item you have lost or found, and our system will automatically
          search for possible matches using AI-powered description matching.
        </p>
      </div>

      {/* How it works */}
      <section className="mb-12">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
          How it works
        </h2>
        <ol className="space-y-3">
          {[
            'Submit a report describing your lost or found item.',
            'Our system compares your description with existing reports using NLP matching.',
            'You receive a report ID and a list of possible matches.',
            'Come back any time and enter your report ID to check for new matches.',
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-semibold flex items-center justify-center text-xs">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </section>

      {/* Action cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {actions.map(({ to, label, description, icon, color, border }) => (
          <Link
            key={to}
            to={to}
            className={`border border-gray-200 rounded-xl p-5 bg-white hover:shadow-md transition-all ${border} group`}
          >
            <div className={`mb-3 ${color}`}>{icon}</div>
            <h3 className="font-semibold text-gray-900 text-sm mb-1 group-hover:text-blue-600 transition-colors">
              {label}
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
          </Link>
        ))}
      </div>
    </main>
  )
}
