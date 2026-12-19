import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  ShoppingBag,
  FolderCheck,
  Star,
  Heart,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { AdminStudentAPI } from '../../api/adminStudent.api';
import type { Student, StudentOrder } from '../../api/adminStudent.api';
import StudentDetailsCard from '../../components/admin/students/StudentDetailsCard';
import PurchaseHistory from '../../components/admin/students/PurchaseHistory';
import BlockModal from '../../components/admin/students/BlockModal';

export const StudentProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [student, setStudent] = useState<Student | null>(null);
  const [orders, setOrders] = useState<StudentOrder[]>([]);
  const [reviewCount, setReviewCount] = useState<number>(0);
  const [wishlistCount, setWishlistCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Action Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'block' | 'unblock' | 'delete' | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStudentProfile = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await AdminStudentAPI.getStudentById(id);
      if (res.success && res.data) {
        setStudent(res.data.student);
        setOrders(res.data.orders || []);
        setReviewCount(res.data.reviewCount || 0);
        setWishlistCount(res.data.wishlistCount || 0);
      }
    } catch (err: any) {
      console.error('Failed to load student details:', err);
      setError(err.response?.data?.message || 'Failed to load student details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentProfile();
  }, [id]);

  const handleOpenAction = (action: 'block' | 'unblock' | 'delete') => {
    setActionType(action);
    setModalOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!student || !actionType) return;
    setActionLoading(true);
    try {
      if (actionType === 'block') {
        await AdminStudentAPI.blockStudent(student._id);
        fetchStudentProfile();
      } else if (actionType === 'unblock') {
        await AdminStudentAPI.unblockStudent(student._id);
        fetchStudentProfile();
      } else if (actionType === 'delete') {
        await AdminStudentAPI.deleteStudent(student._id);
        navigate('/admin/students');
        return;
      }
      setModalOpen(false);
      setActionType(null);
    } catch (err: any) {
      alert(err.response?.data?.message || `Failed to perform ${actionType}.`);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm text-gray-500 font-medium">Loading Student Profile...</p>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 text-center shadow-lg">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Student Not Found</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-6">
          {error || "The student record you requested does not exist or has been deleted."}
        </p>
        <button
          onClick={() => navigate('/admin/students')}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-xl transition-all shadow-lg shadow-blue-500/20"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Students
        </button>
      </div>
    );
  }

  // Calculate Activity counts
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.paymentStatus === 'completed');
  const projectsPurchasedCount = completedOrders.reduce((acc, o) => acc + (o.projects?.length || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Navigation Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/students')}
            className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-xl transition-all"
            title="Back to Students List"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                {student.fullName}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
                  student.accountStatus === 'active'
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                    : student.accountStatus === 'blocked'
                    ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
              >
                {student.accountStatus}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Student ID: #{student._id} • Registered on {new Date(student.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {student.accountStatus === 'blocked' ? (
            <button
              onClick={() => handleOpenAction('unblock')}
              className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-emerald-600/20"
            >
              <ShieldCheck className="w-4 h-4" />
              Unblock Account
            </button>
          ) : (
            <button
              onClick={() => handleOpenAction('block')}
              className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-amber-600/20"
            >
              <ShieldAlert className="w-4 h-4" />
              Block Account
            </button>
          )}

          <button
            onClick={() => handleOpenAction('delete')}
            className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium rounded-xl transition-all shadow-lg shadow-rose-600/20"
          >
            <Trash2 className="w-4 h-4" />
            Delete Student
          </button>
        </div>
      </div>

      {/* Details Card (Personal, Education, Account) */}
      <StudentDetailsCard student={student} />

      {/* Activity Overview Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-5 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white block">{totalOrders}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Orders Placed</span>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-5 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <FolderCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white block">{projectsPurchasedCount}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Projects Owned</span>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-5 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white block">{reviewCount}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Reviews Given</span>
          </div>
        </div>

        <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-5 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <span className="text-2xl font-bold text-gray-900 dark:text-white block">{wishlistCount}</span>
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Wishlist Items</span>
          </div>
        </div>
      </div>

      {/* Purchase History Table */}
      <PurchaseHistory orders={orders} />

      {/* Confirmation Modal */}
      <BlockModal
        isOpen={modalOpen}
        student={student}
        action={actionType}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onClose={() => {
          if (!actionLoading) {
            setModalOpen(false);
            setActionType(null);
          }
        }}
      />
    </div>
  );
};

export default StudentProfile;
