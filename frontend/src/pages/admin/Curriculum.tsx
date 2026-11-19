import { Navigate } from 'react-router-dom'

/** Curriculum designs now live under Subjects, so this route just forwards there. */
export const AdminCurriculum = () => <Navigate to="/admin/subjects" replace />
