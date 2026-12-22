import useReportForm from '../hooks/useReportForm'
import ReportForm from '../components/ReportForm'
import { submitLostReport } from '../api/reports'

export default function ReportLost() {
  const formProps = useReportForm(submitLostReport)

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-7">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-full px-3 py-1 mb-3">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Lost Item
        </span>
        <h1 className="text-2xl font-bold text-gray-900">Report a Lost Item</h1>
        <p className="text-sm text-gray-500 mt-1">
          Fill in as much detail as possible. The description field is the most
          important — it helps our system find matching found reports.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <ReportForm type="lost" {...formProps} />
      </div>
    </main>
  )
}
