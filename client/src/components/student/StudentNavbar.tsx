import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { getImageUrl } from "../../utils/imageUrl";

export default function StudentNavbar() {
  const { user, isAuthenticated } = useAuth();

  const isStudent = isAuthenticated && user?.role === "Student";

  if (!isStudent) {
    // Do not render anything if not a student
    return null;
  }

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white shadow-md flex justify-between items-center px-4 py-2 z-50">
      {/* Left side navigation links */}
      <div className="flex space-x-4">
        <Link to="/" className="text-lg font-bold">Logo</Link>
        <Link to="/home" className="hover:text-blue-500">Home</Link>
        <Link to="/projects" className="hover:text-blue-500">Projects</Link>
        <Link to="/categories" className="hover:text-blue-500">Categories</Link>
        <Link to="/ai-finder" className="hover:text-blue-500">AI Project Finder</Link>
        <Link to="/pricing" className="hover:text-blue-500">Pricing</Link>
        <Link to="/blogs" className="hover:text-blue-500">Blogs</Link>
        <Link to="/about" className="hover:text-blue-500">About</Link>
        <Link to="/contact" className="hover:text-blue-500">Contact</Link>
      </div>

      {/* Right side controls */}
      <div className="flex items-center space-x-4">
        {/* Global Search */}
        <input
          type="text"
          placeholder="Search..."
          className="border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {/* Wishlist */}
        <button className="hover:text-blue-500">Wishlist ❤️</button>
        {/* Cart */}
        <button className="hover:text-blue-500">Cart 🛒</button>
        {/* Notifications */}
        <button className="hover:text-blue-500">🔔</button>
        {/* Dark Mode toggle placeholder */}
        <button className="hover:text-blue-500">🌙</button>
        {/* Student Avatar */}
        <img
          key={user?.avatar}
          src={getImageUrl(user?.avatar) || "/default-avatar.png"}
          alt="avatar"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/default-avatar.png'; }}
          className="w-8 h-8 rounded-full object-cover"
        />
        {/* Student Name */}
        <span className="font-medium">{user?.fullName}</span>
      </div>
    </nav>
  );
}
