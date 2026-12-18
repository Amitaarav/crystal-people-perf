import React from "react";

export function CrystalMark({ className = "w-6 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 88"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M60 8L28 32C25.5 33.9 25 37.3 26.8 39.7C28.6 42.1 32 42.6 34.4 40.8L60 21.6L85.6 40.8C88 42.6 91.4 42.1 93.2 39.7C95 37.3 94.5 33.9 92 32L60 8Z"
        fill="currentColor"
      />
      <path
        d="M57 30C55 39 46 47 32 54L12 64C7.5 66.2 5.8 71.5 8 75.8C10.2 80.1 15.5 81.8 19.8 79.6L46 66C54.5 61.5 58 51.5 58 38V30H57Z"
        fill="currentColor"
      />
      <path
        d="M63 30C65 39 74 47 88 54L108 64C112.5 66.2 114.2 71.5 112 75.8C109.8 80.1 104.5 81.8 100.2 79.6L74 66C65.5 61.5 62 51.5 62 38V30H63Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SearchIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="8.75"
        cy="8.75"
        r="5.75"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M13 13L17 17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CheckIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4.5 10.5L8.25 14.25L15.5 6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SparkleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M10 2.5L11.8 7.6L17 9.5L11.8 11.4L10 16.5L8.2 11.4L3 9.5L8.2 7.6L10 2.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AlertIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.5" />
      <line
        x1="10"
        y1="6.25"
        x2="10"
        y2="10.75"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="10" cy="13.75" r="0.9" fill="currentColor" />
    </svg>
  );
}

export function LogoutIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 4H5.5C4.67 4 4 4.67 4 5.5V14.5C4 15.33 4.67 16 5.5 16H8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M12.5 6.5L16 10L12.5 13.5M16 10H8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowRightIcon({
  className = "w-4 h-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 10H16M16 10L11 5M16 10L11 15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SpinnerIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      className={`animate-spin-smooth ${className}`}
      aria-hidden="true"
    >
      <circle
        cx="10"
        cy="10"
        r="7"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <path
        d="M10 3A7 7 0 0 1 17 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
