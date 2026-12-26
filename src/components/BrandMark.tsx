export function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 2.5L5.5 7.4V17.4C5.5 25.1 10.8 31.2 18 33.5C25.2 31.2 30.5 25.1 30.5 17.4V7.4L18 2.5Z"
        fill="#0F172A"
      />
      <path
        d="M18 5.2L8.2 9.1V17.2C8.2 23.4 12.4 28.4 18 30.5C23.6 28.4 27.8 23.4 27.8 17.2V9.1L18 5.2Z"
        stroke="#0F766E"
        strokeWidth="1.6"
      />
      <path
        d="M12.5 13.5H23.5M12.5 18H20.5M12.5 22.5H18"
        stroke="#F8FAFC"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="22.8" cy="22.5" r="2.2" fill="#14B8A6" />
    </svg>
  );
}
