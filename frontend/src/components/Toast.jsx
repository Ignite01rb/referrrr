import { useEffect } from "react";

export default function Toast({ message, show, setShow }) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => setShow(false), 2500);
      return () => clearTimeout(timer);
    }
  }, [show]);

  return (
    <div
      className={`fixed bottom-6 right-6 px-4 py-3 rounded-xl shadow-lg text-sm transition-all duration-300
      ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"}
      bg-gradient-to-r from-purple-600 to-indigo-600`}
    >
      {message}
    </div>
  );
}