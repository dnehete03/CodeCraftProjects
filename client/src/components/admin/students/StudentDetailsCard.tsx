import React from 'react';
import { User, Mail, Phone, GraduationCap, BookOpen, GitBranch, Calendar, ShieldCheck, Clock, Award } from 'lucide-react';
import type { Student } from '../../../api/adminStudent.api';

interface StudentDetailsCardProps {
  student: Student;
}

export const StudentDetailsCard: React.FC<StudentDetailsCardProps> = ({ student }) => {
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {/* Personal Info Card */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
            <User className="w-5 h-5 text-blue-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Personal Information</h3>
          </div>
          <div className="space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <img
                src={student.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.fullName)}`}
                alt={student.fullName}
                className="w-12 h-12 rounded-2xl object-cover border border-gray-200 dark:border-gray-700 shadow-sm"
              />
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white text-base">{student.fullName}</h4>
                <span className="text-xs text-gray-400 font-mono">ID: #{student._id}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="truncate">{student.email}</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span>{student.phone || 'Not Provided'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Education Info Card */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
            <GraduationCap className="w-5 h-5 text-purple-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Education Information</h3>
          </div>
          <div className="space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <GraduationCap className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
              <div>
                <span className="text-xs text-gray-400 block font-medium">College</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">{student.college || 'Not Specified'}</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <BookOpen className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
              <div>
                <span className="text-xs text-gray-400 block font-medium">Course</span>
                <span className="font-medium text-gray-700 dark:text-gray-300">{student.course || 'N/A'}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <div>
                  <span className="text-xs text-gray-400 block">Branch</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">{student.branch || 'N/A'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <div>
                  <span className="text-xs text-gray-400 block">Semester</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">{student.semester || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Info Card */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-700">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <h3 className="font-bold text-gray-900 dark:text-white text-base">Account Information</h3>
          </div>
          <div className="space-y-3.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 font-medium">Role</span>
              <span className="px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-semibold text-xs rounded-full">
                {student.role}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-400 font-medium">Status</span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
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
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div>
                <span className="text-xs text-gray-400 block">Registration Date</span>
                <span className="text-xs font-medium">{formatDate(student.createdAt)}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
              <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <div>
                <span className="text-xs text-gray-400 block">Last Login</span>
                <span className="text-xs font-medium">{formatDate(student.lastLogin)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailsCard;
