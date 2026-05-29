const footerLinks = [
  "Meta",
  "About",
  "Blog",
  "Jobs",
  "Help",
  "API",
  "Privacy",
  "Terms",
  "Locations",
  "Instagram Lite",
  "Threads",
  "Contact Uploading & Non-Users",
  "Meta Verified",
];

export default function Footer() {
  return (
    <footer className="w-full max-w-[560px] mx-auto pt-12 pb-8 px-8">
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mb-4">
        {footerLinks.map((link) => (
          <span
            key={link}
            className="text-xs text-gray-400 cursor-pointer hover:underline"
          >
            {link}
          </span>
        ))}
      </div>
      <p className="text-center text-xs text-gray-400">
        © {new Date().getFullYear()} Instagram from Meta
      </p>
    </footer>
  );
}