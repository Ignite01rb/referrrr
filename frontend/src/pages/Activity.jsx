import AppSidebar from "../components/AppSidebar";
import Navbar from "../components/Navbar";

export default function Activity() {
  return (
    <div className="flex h-screen bg-[#020617] text-white">
      <AppSidebar />
      <div className="flex-1 p-6">
        <Navbar />

        <div className="mt-6 bg-white/5 p-6 rounded-xl">
          <p className="text-gray-400">No recent activity</p>
        </div>
      </div>
    </div>
  );
}