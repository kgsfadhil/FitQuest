import { useState } from 'react';
import { parseDecimal } from '../lib/format';

/** Input angka/teks satu baris dengan label, untuk form profil. */
export function NumField({
  label,
  unit,
  value,
  onChange,
  decimal = false,
}: {
  label: string;
  unit?: string;
  value: number;
  onChange: (v: number) => void;
  decimal?: boolean;
}) {
  const [text, setText] = useState(String(value).replace('.', ','));
  return (
    <label className="flex min-h-12 items-center justify-between gap-3 px-4 py-2">
      <span className="text-sm text-gray-300">{label}</span>
      <span className="flex items-center gap-1.5">
        <input
          inputMode={decimal ? 'decimal' : 'numeric'}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const v = parseDecimal(e.target.value);
            if (v != null) onChange(v);
          }}
          className="w-24 rounded-lg bg-bg px-2 py-1.5 text-right font-semibold text-white outline-none ring-1 ring-line focus:ring-neon"
        />
        {unit && <span className="w-9 text-sm text-gray-500">{unit}</span>}
      </span>
    </label>
  );
}

export function DateField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex min-h-12 items-center justify-between gap-3 px-4 py-2">
      <span className="text-sm text-gray-300">{label}</span>
      <input
        type="date"
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="rounded-lg bg-bg px-2 py-1.5 font-semibold text-white outline-none ring-1 ring-line focus:ring-neon [color-scheme:dark]"
      />
    </label>
  );
}
