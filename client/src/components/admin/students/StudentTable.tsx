import React from 'react';
import { Eye, ShieldAlert, ShieldCheck, Trash2, GraduationCap, Calendar, Clock } from 'lucide-react';
import type { Student } from '../../../api/adminStudent.api';
import { useNavigate } from 'react-router-dom';

interface StudentTableProps {
  students: Student[];
  loading: boolean;
  onBlockAction: (student: Student, action: 'block' | 'unblock') => void;
  onDeleteAction: (student: Student) => void;
}

export const StudentTable: React.FC<StudentTableProps> = ({
  students,
  loading,
  onBlockAction,
  onDeleteAction,
}) => {
  const navigate = useNavigate();

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm overflow-hidden p-6 space-y-4 animate-pulse">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-14 bg-gray-100 dark:bg-gray-700/50 rounded-xl w-full" />
        ))}
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 p-12 text-center shadow-sm">
        <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-500 flex items-center justify-center mx-auto mb-4">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Students Found</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
          There are no students matching your current search or filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm overflow-hidden backdrop-blur-md">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/80 dark:bg-gray-900/50 border-b border-gray-200/80 dark:border-gray-700/80 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4">Contact</th>
              <th className="px-6 py-4">Education</th>
              <th className="px-6 py-4">Account Status</th>
              <th className="px-6 py-4">Registration Date</th>
              <th className="px-6 py-4">Last Login</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-sm">
            {students.map((student) => (
              <tr
                key={student._id}
                className="hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors group"
              >
                {/* Avatar & Name */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.fullName)}`}
                      alt={student.fullName}
                      className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700 shadow-sm"
                    />
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-1.5">
                        {student.fullName}
                      </div>
                      <span className="text-xs text-gray-400 font-mono">ID: #{student._id.slice(-6)}</span>
                    </div>
                  </div>
                </td>

                {/* Email & Phone */}
                <td className="px-6 py-4">
                  <div className="text-gray-900 dark:text-gray-200">{student.email}</div>
                  <div className="text-xs text-gray-400">{student.phone || 'N/A'}</div>
                </td>

                {/* College / Course / Branch */}
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-800 dark:text-gray-200 max-w-[200px] truncate" title={student.college}>
                    {student.college || 'N/A'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {[student.course, student.branch].filter(Boolean).join(' • ') || 'N/A'}
                  </div>
                </td>

                {/* Account Status Badge */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                      student.accountStatus === 'active'
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                        : student.accountStatus === 'blocked'
                        ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        student.accountStatus === 'active'
                          ? 'bg-emerald-500'
                          : student.accountStatus === 'blocked'
                          ? 'bg-rose-500'
                          : 'bg-gray-400'
                      }`}
                    />
                    {student.accountStatus}
                  </span>
                </td>

                {/* Registration Date */}
                <td className="px-6 py-4 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    {formatDate(student.createdAt)}
                  </div>
                </td>

                {/* Last Login */}
                <td className="px-6 py-4 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    {formatDate(student.lastLogin)}
                  </div>
                </td>

                {/* Actions */}
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => navigate(`/admin/students/${student._id}`)}
                      title="View Student Profile"
                      className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-all"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {student.accountStatus === 'blocked' ? (
                      <button
                        onClick={() => onBlockAction(student, 'unblock')}
                        title="Unblock Student"
                        className="p-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-xl transition-all"
                      >
                        <ShieldCheck className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => onBlockAction(student, 'block')}
                        title="Block Student"
                        className="p-2 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/30 rounded-xl transition-all"
                      >
                        <ShieldAlert className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={() => onDeleteAction(student)}
                      title="Delete Student"
                      className="p-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentTable;
