export function FlowerSprig({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 180 130" fill="none" aria-hidden="true">
      <path
        d="M14 116C55 121 77 95 92 51M66 101C101 103 123 80 137 48"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="3 5"
      />
      <path
        d="M69 94C52 92 45 82 46 73C58 74 67 81 69 94ZM104 87C104 72 113 65 123 64C123 76 116 84 104 87Z"
        fill="var(--lilac)"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M92 46C78 34 78 24 86 23C89 15 98 16 100 24C109 23 111 32 104 37C106 46 98 50 92 46Z"
        fill="var(--butter)"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="94" cy="34" r="3" fill="var(--berry)" />
      <path
        d="M137 44C125 35 126 27 132 26C135 19 142 21 143 27C151 26 152 34 147 38C149 45 142 48 137 44Z"
        fill="var(--paper)"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="139" cy="34" r="2.5" fill="var(--berry)" />
      <path
        d="M31 99C24 92 25 86 30 85C32 80 38 81 39 86C45 86 46 92 42 95C43 101 37 103 34 99Z"
        fill="var(--paper)"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="35" cy="91" r="2" fill="var(--berry)" />
    </svg>
  )
}
