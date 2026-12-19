import { Review } from '../../models/Review.model';
import { User } from '../../models/user.model';
import { Project } from '../../models/project.model';
import { Types } from 'mongoose';

export class ReviewService {
  static async getReviews({
    page = 1,
    limit = 10,
    search = '',
    status,
    rating,
  }: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    rating?: number;
  }) {
    const query: any = {};

    if (status) {
      query.status = { $regex: new RegExp(`^${status}$`, 'i') };
    }

    if (rating) {
      query.rating = Number(rating);
    }

    if (search) {
      // Match students or projects by name
      const [matchingStudents, matchingProjects] = await Promise.all([
        User.find({
          $or: [
            { fullName: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
          ],
        }).select('_id'),
        Project.find({
          title: { $regex: search, $options: 'i' },
        }).select('_id'),
      ]);

      const studentIds = matchingStudents.map((s) => s._id);
      const projectIds = matchingProjects.map((p) => p._id);

      query.$or = [
        { studentId: { $in: studentIds } },
        { projectId: { $in: projectIds } },
        { comment: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
      .populate('studentId', 'fullName email avatar college')
      .populate('projectId', 'title category thumbnail price')
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    return { total, page, limit, reviews };
  }

  static async getReviewById(id: string) {
    if (!Types.ObjectId.isValid(id)) return null;
    return await Review.findById(id)
      .populate('studentId', 'fullName email avatar college course branch semester')
      .populate('projectId', 'title category thumbnail price');
  }

  static async approveReview(id: string) {
    return await Review.findByIdAndUpdate(
      id,
      { status: 'Approved' },
      { new: true }
    )
      .populate('studentId', 'fullName email avatar college')
      .populate('projectId', 'title category thumbnail price');
  }

  static async rejectReview(id: string) {
    return await Review.findByIdAndUpdate(
      id,
      { status: 'Rejected' },
      { new: true }
    )
      .populate('studentId', 'fullName email avatar college')
      .populate('projectId', 'title category thumbnail price');
  }

  static async addAdminResponse(id: string, response: string) {
    return await Review.findByIdAndUpdate(
      id,
      { adminResponse: response },
      { new: true }
    )
      .populate('studentId', 'fullName email avatar college')
      .populate('projectId', 'title category thumbnail price');
  }

  static async deleteReview(id: string) {
    return await Review.findByIdAndDelete(id);
  }
}
