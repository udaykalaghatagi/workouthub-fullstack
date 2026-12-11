function Loader({ message = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-10 h-10 border-4 border-neutral-800 border-t-[#FF6B00] rounded-full animate-spin" />
      <p className="text-sm text-[#A3A3A3]">{message}</p>
    </div>
  );
}

export default Loader;
