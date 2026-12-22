import useReportForm from '../hooks/useReportForm'
import ReportForm from '../components/ReportForm'
import { submitFoundReport } from '../api/reports'

export default function ReportFound() {
  const formProps = useReportForm(submitFoundReport)

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-7">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 border border-green-200 rounded-full px-3 py-1 mb-3">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Found Item
        </span>
        <h1 className="text-2xl font-bold text-gray-900">Report a Found Item</h1>
        <p className="text-sm text-gray-500 mt-1">
          Describe the item you found in as much detail as possible. Our system will
          search for matching lost-item reports automatically.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <ReportForm type="found" {...formProps} />
      </div>
    </main>
  )
}
