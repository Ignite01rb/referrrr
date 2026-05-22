export default function Card({ title, children }) {
  return (
    <div className="
      bg-white/5 backdrop-blur-xl
      border border-white/10
      p-5 rounded-2xl
      shadow-lg
      hover:shadow-purple-500/10
      hover:scale-[1.01]
      transition-all duration-300
    ">
      <p className="text-xs text-gray-400 mb-2 uppercase tracking-wide">
        {title}
      </p>
      {children}
    </div>
  );
}