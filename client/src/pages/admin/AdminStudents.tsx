import React, { useState, useEffect } from 'react';
import { Users, AlertCircle, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { AdminStudentAPI } from '../../api/adminStudent.api';
import type { Student } from '../../api/adminStudent.api';
import StudentFilters from '../../components/admin/students/StudentFilters';
import StudentTable from '../../components/admin/students/StudentTable';
import BlockModal from '../../components/admin/students/BlockModal';

export const AdminStudents: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [actionType, setActionType] = useState<'block' | 'unblock' | 'delete' | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AdminStudentAPI.getStudents({
        page,
        limit,
        search,
        status,
      });
      if (res.success) {
        setStudents(res.students);
        setTotal(res.total);
      }
    } catch (err: any) {
      console.error('Failed to fetch students:', err);
      setError(err.response?.data?.message || 'Failed to load students list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [page, search, status]);

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPage(1);
  };

  const handleOpenBlockAction = (student: Student, action: 'block' | 'unblock') => {
    setSelectedStudent(student);
    setActionType(action);
    setModalOpen(true);
  };

  const handleOpenDeleteAction = (student: Student) => {
    setSelectedStudent(student);
    setActionType('delete');
    setModalOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedStudent || !actionType) return;
    setActionLoading(true);
    try {
      if (actionType === 'block') {
        await AdminStudentAPI.blockStudent(selectedStudent._id);
      } else if (actionType === 'unblock') {
        await AdminStudentAPI.unblockStudent(selectedStudent._id);
      } else if (actionType === 'delete') {
        await AdminStudentAPI.deleteStudent(selectedStudent._id);
      }
      setModalOpen(false);
      setSelectedStudent(null);
      setActionType(null);
      fetchStudents();
    } catch (err: any) {
      alert(err.response?.data?.message || `Failed to ${actionType} student.`);
    } finally {
      setActionLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">
                Student Management
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Manage all registered student accounts, statuses, and profiles.
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchStudents}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 p-4 rounded-2xl flex items-center gap-3 text-rose-700 dark:text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters */}
      <StudentFilters
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        status={status}
        onStatusChange={(val) => {
          setStatus(val);
          setPage(1);
        }}
        onReset={handleResetFilters}
      />

      {/* Table */}
      <StudentTable
        students={students}
        loading={loading}
        onBlockAction={handleOpenBlockAction}
        onDeleteAction={handleOpenDeleteAction}
      />

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md px-6 py-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
          <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
            Showing Page <span className="font-bold text-gray-900 dark:text-white">{page}</span> of{' '}
            <span className="font-bold text-gray-900 dark:text-white">{totalPages}</span> ({total} total students)
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="p-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {[...Array(totalPages)].map((_, idx) => {
              const pageNum = idx + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                    page === pageNum
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                      : 'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="p-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <BlockModal
        isOpen={modalOpen}
        student={selectedStudent}
        action={actionType}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onClose={() => {
          if (!actionLoading) {
            setModalOpen(false);
            setSelectedStudent(null);
            setActionType(null);
          }
        }}
      />
    </div>
  );
};

export default AdminStudents;
