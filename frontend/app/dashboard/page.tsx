"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
  }, [router]);

  if (!user) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Welcome, {user.name}</h1>
      
      {user.role === "student" && (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Your Enrolled Courses</h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">Resume your learning journey.</p>
          </div>
          <div className="border-t border-gray-200 p-6">
            <p className="text-gray-500">You are not enrolled in any courses yet.</p>
            <div className="mt-4">
              <Link href="/courses" className="text-blue-600 hover:text-blue-800 font-medium">
                Browse courses &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}

      {user.role === "instructor" && (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
            <div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Instructor Dashboard</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">Manage your courses and students.</p>
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium">
              Create New Course
            </button>
          </div>
          <div className="border-t border-gray-200 p-6">
            <p className="text-gray-500">You haven't created any courses yet.</p>
          </div>
        </div>
      )}
    </div>
  );
}
