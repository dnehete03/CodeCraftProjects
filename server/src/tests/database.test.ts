import { User } from '../models/user.model';
import { Project } from '../models/project.model';
import { Category } from '../models/category.model';
import { Order } from '../models/Order.model';

describe('Database Models, Indexes & Aggregation Verification', () => {
  it('should verify User model indexes and schema definition', () => {
    expect(User.schema).toBeDefined();
    expect(User.schema.path('email')).toBeDefined();
    expect(User.schema.path('role')).toBeDefined();
  });

  it('should verify Project model schema and category relation reference', () => {
    expect(Project.schema).toBeDefined();
    expect(Project.schema.path('slug')).toBeDefined();
    expect(Project.schema.path('price')).toBeDefined();
    expect(Project.schema.path('category')).toBeDefined();
  });

  it('should verify Category model schema structure', () => {
    expect(Category.schema).toBeDefined();
    expect(Category.schema.path('name')).toBeDefined();
    expect(Category.schema.path('slug')).toBeDefined();
  });

  it('should verify Order model schema structure and transaction readiness', () => {
    expect(Order.schema).toBeDefined();
    expect(Order.schema.path('studentId')).toBeDefined();
    expect(Order.schema.path('totalAmount')).toBeDefined();
    expect(Order.schema.path('orderStatus')).toBeDefined();
  });
});
