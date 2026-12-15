import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldCheck, Lock, FileText, CheckCircle2, Trash2 } from 'lucide-react'
import { motion } from 'framer-motion'

export const Privacy = () => {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gradia-grey-100 text-gradia-ink">
      {/* Top Navigation */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-gradia-grey-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-xl font-black text-gradia-deep tracking-tight" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Gradia Minds
            </Link>
            <span className="text-xs bg-gradia-mint text-gradia-deep px-2.5 py-1 rounded-full font-semibold border border-gradia-mint-dark">
              Privacy & Data Notice
            </span>
          </div>

          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm font-semibold text-gradia-grey-700 hover:text-gradia-deep transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-gradia-grey-200 p-8 sm:p-12 shadow-sm space-y-8"
        >
          {/* Header */}
          <div className="border-b border-gradia-grey-200 pb-6">
            <div className="flex items-center gap-2 text-gradia-deep text-sm font-bold uppercase tracking-wider mb-2">
              <ShieldCheck className="w-5 h-5" />
              Kenya Data Protection Act (2019) Compliant
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-gradia-ink tracking-tight">
              Privacy & Child Data Protection Notice
            </h1>
            <p className="text-sm text-gradia-grey-700 mt-2">
              Notice Version: <span className="font-mono font-semibold text-gradia-ink">2026-11-27</span> • Effective for the Gradia Minds Pilot Program
            </p>
          </div>

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gradia-ink flex items-center gap-2">
              <FileText className="w-5 h-5 text-gradia-deep" />
              1. What Information We Collect (Data Minimization)
            </h2>
            <p className="text-sm text-gradia-grey-700 leading-relaxed">
              In accordance with Section 30 of the Kenya Data Protection Act 2019, Gradia Minds strictly follows the principle of data minimization. We only collect the minimal information necessary to deliver adaptive learning and progress reports to parents:
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-gradia-grey-100 rounded-2xl p-4 border border-gradia-grey-200">
                <p className="text-sm font-bold text-gradia-ink mb-2">Parent / Guardian Data:</p>
                <ul className="text-xs text-gradia-grey-700 space-y-1.5 list-disc list-inside">
                  <li>Full name</li>
                  <li>Email address (for account sign-in & receipts)</li>
                  <li>Phone number (for M-Pesa subscription payments)</li>
                  <li>Account password (stored as a bcrypt hash)</li>
                </ul>
              </div>
              <div className="bg-gradia-grey-100 rounded-2xl p-4 border border-gradia-grey-200">
                <p className="text-sm font-bold text-gradia-ink mb-2">Child Profile Data:</p>
                <ul className="text-xs text-gradia-grey-700 space-y-1.5 list-disc list-inside">
                  <li>Display name or nickname</li>
                  <li>Grade level (Grade 7, 8, or 9)</li>
                  <li>Birth month and birth year (age verification)</li>
                  <li>4-digit profile PIN (stored as a bcrypt hash)</li>
                  <li>Math quiz answers & lesson progress</li>
                </ul>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-gradia-warning-soft border border-gradia-yellow text-xs text-gradia-warning-text font-medium">
              ⚠️ <strong>What we NEVER collect:</strong> We do NOT collect child photographs, full dates of birth, National IDs, student phone numbers, physical home addresses, or school names.
            </div>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gradia-ink flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-gradia-deep" />
              2. Why We Collect This Data (Purpose of Processing)
            </h2>
            <p className="text-sm text-gradia-grey-700 leading-relaxed">
              We process learning data exclusively to:
            </p>
            <ul className="text-sm text-gradia-grey-700 space-y-2 list-disc list-inside ml-2">
              <li><strong>Personalize Learning:</strong> Adapt math question difficulty and scaffolding using Bayesian Knowledge Tracing based on your child's demonstrated mastery.</li>
              <li><strong>Parental Reporting:</strong> Provide parents with weekly summaries, mastery rates, and identified strengths and weaknesses.</li>
              <li><strong>Manage Access:</strong> Verify active family subscriptions and pilot access periods.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gradia-ink flex items-center gap-2">
              <Lock className="w-5 h-5 text-gradia-deep" />
              3. Family Digital Safety & Profile PINs
            </h2>
            <p className="text-sm text-gradia-grey-700 leading-relaxed">
              Each child profile is secured with a mandatory 4-digit PIN. This teaches teenagers digital boundary management and prevents younger siblings from altering learning records. Parent profiles are also PIN-locked to prevent learners from reaching payment settings or data deletion options.
            </p>
            <p className="text-sm text-gradia-grey-700 leading-relaxed">
              <strong>Lockout Protection:</strong> Entering an incorrect PIN 5 times locks the profile for 15 minutes to prevent brute-force attempts.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gradia-ink flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-gradia-deep" />
              4. Who Has Access to the Data
            </h2>
            <p className="text-sm text-gradia-grey-700 leading-relaxed">
              Data is accessible only to:
            </p>
            <ul className="text-sm text-gradia-grey-700 space-y-1.5 list-disc list-inside ml-2">
              <li>Your family members using their authorized PINs.</li>
              <li>The Gradia Minds engineering and pedagogical support team, strictly for debugging technical issues during the pilot.</li>
            </ul>
            <p className="text-sm font-semibold text-gradia-ink">
              We do not sell, rent, or monetize your or your child's data to third parties, advertisers, or data brokers.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-gradia-ink flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-gradia-error" />
              5. Right to Erasure & Consent Withdrawal
            </h2>
            <p className="text-sm text-gradia-grey-700 leading-relaxed">
              Under Part IV of the Kenya Data Protection Act 2019, parents have the absolute right to withdraw consent and request immediate deletion of data:
            </p>
            <ul className="text-sm text-gradia-grey-700 space-y-2 list-disc list-inside ml-2">
              <li>
                <strong>Delete Child Profile:</strong> You can delete a child profile at any time in Parent Settings. This permanently purges all their quiz attempts, skill mastery levels, progress records, and personal identifiers.
              </li>
              <li>
                <strong>Delete Family Account:</strong> Parents can delete the entire family account using their account password.
              </li>
            </ul>
          </section>

          {/* Contact */}
          <div className="pt-6 border-t border-gradia-grey-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-gradia-grey-700">Questions or Data Inquiries?</p>
              <p className="text-sm font-bold text-gradia-ink">info@gradiaminds.co.ke</p>
            </div>
            <Link
              to="/signup"
              className="px-5 py-2.5 rounded-2xl bg-gradia-green hover:bg-gradia-green-hover text-gradia-ink font-bold text-sm shadow-sm transition-all"
            >
              Continue to Sign Up
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  )
}

export default Privacy
