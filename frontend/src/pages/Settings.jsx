import { useState } from "react";
import AppSidebar from "../components/AppSidebar";
import Navbar from "../components/Navbar";

export default function Settings() {
  const [dark, setDark] = useState(true);
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="flex h-screen bg-[#020617] text-white">
  <AppSidebar />

  <div className="flex-1 flex flex-col">
    <Navbar />

    <div className="flex-1 overflow-y-auto px-8 pt-6 pb-8">

      {/* HEADER */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold">Settings</h2>
        <p className="text-gray-400 text-sm">
          Customize your experience
        </p>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-2 gap-6">

        {/* GENERAL */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
          <h3 className="font-semibold">General</h3>

          <div className="flex justify-between items-center">
            <span>Dark Mode</span>
            <button className="bg-gray-800 px-3 py-1 rounded">
              ON
            </button>
          </div>

          <div className="flex justify-between items-center">
            <span>Notifications</span>
            <button className="bg-gray-800 px-3 py-1 rounded">
              Enabled
            </button>
          </div>
        </div>

        {/* SECURITY */}
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl space-y-4">
          <h3 className="font-semibold">Security</h3>

          <input
            type="password"
            placeholder="New Password"
            className="input"
          />

          <button className="bg-purple-600 px-3 py-2 rounded">
            Update Password
          </button>
        </div>

        {/* DANGER */}
        <div className="bg-white/5 border border-red-500/20 p-6 rounded-2xl col-span-2">
          <h3 className="text-red-400 mb-2">Danger Zone</h3>

          <button className="bg-red-600 px-4 py-2 rounded">
            Delete Account
          </button>
        </div>

      </div>

    </div>
  </div>
</div>
  );
}