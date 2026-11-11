import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Plus, PencilSimple, Trash, ChartBar, CaretRight } from '@phosphor-icons/react'
import { curriculumData, MainSubject, CurriculumSubject } from '@/data/curriculumData'

export const AdminSubStrands = () => {
  const [strands] = useState<MainSubject[]>(curriculumData)
  const [selectedStrand, setSelectedStrand] = useState<MainSubject | null>(null)
  const [selectedCurriculum, setSelectedCurriculum] = useState<CurriculumSubject | null>(null)

  const handleDelete = (_strandId: string, _curriculumId: string, _substrandId: string) => {
    if (!confirm('Are you sure you want to delete this sub-strand?')) return
  }

  if (selectedCurriculum && selectedStrand) {
    return (
      <div className="adm-rise">
        <div>
          <div>
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedCurriculum(null)}
                    className="p-1.5 sm:p-2 rounded-full bg-white border border-adm-line hover:bg-white transition-all"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-brand-ink" />
                  </button>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-semibold text-brand-ink">
                      {selectedCurriculum.name}
                    </h1>
                    <p className="text-xs text-adm-muted hidden sm:block">
                      {selectedStrand.name}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {selectedCurriculum.subStrands.map((substrand) => (
                    <div
                      key={substrand.id}
                      className="bg-white rounded-xl border border-adm-line p-3 sm:p-4 hover:border-emerald-300 transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-brand-purple flex items-center justify-center `}>
                          {(() => {
                            const Icon = selectedCurriculum.icon
                            return <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={2.5} />
                          })()}
                        </div>
                        <div className="flex gap-1.5">
                          <button className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-brand-purple-10 hover:bg-brand-purple-20 flex items-center justify-center transition-all">
                            <PencilSimple className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-purple" />
                          </button>
                          <button
                            onClick={() => handleDelete(selectedStrand.id, selectedCurriculum.id, substrand.id)}
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center transition-all"
                          >
                            <Trash className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-600" />
                          </button>
                        </div>
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-brand-ink">
                        {substrand.name}
                      </h3>
                    </div>
                  ))}
                </div>

                <button className="w-full p-4 rounded-xl bg-brand-purple border border-emerald-200 hover:border-emerald-300 transition-all flex items-center justify-center gap-2">
                  <Plus className="w-5 h-5 text-emerald-600" />
                  <span className="font-semibold text-emerald-700">Add Sub-strand</span>
                </button>
              </div>
            </>
          </div>
        </div>
      </div>
    )
  }

  if (selectedStrand) {
    return (
      <div className="adm-rise">
        <div>
          <div>
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedStrand(null)}
                    className="p-1.5 sm:p-2 rounded-full bg-white border border-adm-line hover:bg-white transition-all"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-brand-ink" />
                  </button>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-semibold text-brand-ink">
                      {selectedStrand.name}
                    </h1>
                    <p className="text-xs text-adm-muted hidden sm:block">
                      Select a curriculum subject
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {selectedStrand.curriculumSubjects.map((curriculum) => {
                    const Icon = curriculum.icon
                    return (
                    <button
                      key={curriculum.id}
                      onClick={() => setSelectedCurriculum(curriculum)}
                      className="bg-white rounded-xl border border-adm-line p-3 sm:p-4 hover:border-emerald-300 transition-all text-left"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-purple flex items-center justify-center `}>
                          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={2.5} />
                        </div>
                        <CaretRight className="w-4 h-4 sm:w-5 sm:h-5 text-adm-muted" />
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-brand-ink mb-1.5">
                        {curriculum.name}
                      </h3>
                      <div className="text-xs text-adm-muted">
                        {curriculum.subStrands.length} sub-strands
                      </div>
                    </button>
                    )
                  })}
                </div>
              </div>
            </>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="adm-rise">
      <div>
        <div>
          <>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Link
                    to="/admin"
                    className="p-1.5 sm:p-2 rounded-full bg-white border border-adm-line hover:bg-white transition-all"
                  >
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-brand-ink" />
                  </Link>
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-purple flex items-center justify-center ">
                      <ChartBar className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-semibold text-brand-ink">
                        Manage Sub-strands
                      </h1>
                      <p className="text-xs text-adm-muted hidden sm:block">
                        Select a strand to manage sub-strands
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {strands.map((strand) => {
                  const Icon = strand.icon
                  return (
                    <button
                      key={strand.id}
                      onClick={() => setSelectedStrand(strand)}
                      className="bg-white rounded-xl border border-adm-line p-3 sm:p-4 hover:border-emerald-300 transition-all text-left"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-purple flex items-center justify-center `}>
                          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" strokeWidth={2.5} />
                        </div>
                        <CaretRight className="w-4 h-4 sm:w-5 sm:h-5 text-adm-muted" />
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-brand-ink mb-1.5">
                        {strand.name}
                      </h3>
                      <div className="text-xs text-adm-muted">
                        {strand.curriculumSubjects.reduce((acc, curr) => acc + curr.subStrands.length, 0)} sub-strands
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </>
        </div>
      </div>
    </div>
  )
}

