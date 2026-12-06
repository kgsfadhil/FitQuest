import { useState } from 'react';
import Sheet from './Sheet';
import { parseDecimal } from '../lib/format';

export interface NumberField {
  title: string;
  unit: string;
  hint?: string;
  initial?: number;
  min: number;
  max: number;
  decimal: boolean;
}

export default function NumberSheet({
  field,
  onSave,
  onClose,
}: {
  field: NumberField;
  onSave: (v: number | undefined) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState(field.initial != null ? String(field.initial).replace('.', ',') : '');
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    if (!text.trim()) {
      onSave(undefined);
      return;
    }
    const v = parseDecimal(text);
    if (v == null || v < field.min || v > field.max) {
      setError(`Masukkan angka antara ${field.min} dan ${field.max}`);
      return;
    }
    onSave(field.decimal ? Math.round(v * 10) / 10 : Math.round(v));
  };

  return (
    <Sheet onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <h2 className="text-lg font-bold text-white">{field.title}</h2>
        {field.hint && <p className="mt-0.5 text-sm text-gray-400">{field.hint}</p>}
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-bg px-4 py-3 ring-1 ring-line focus-within:ring-neon">
          <input
            autoFocus
            inputMode={field.decimal ? 'decimal' : 'numeric'}
            pattern={field.decimal ? undefined : '[0-9]*'}
            enterKeyHint="done"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(null);
            }}
            className="w-full bg-transparent text-3xl font-bold text-white outline-none"
            placeholder="0"
          />
          <span className="text-lg text-gray-400">{field.unit}</span>
        </div>
        {error && <p className="mt-2 text-sm text-pink">{error}</p>}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button type="button" onClick={onClose} className="min-h-12 rounded-2xl bg-panel2 font-semibold">
            Batal
          </button>
          <button type="submit" className="min-h-12 rounded-2xl bg-neon font-bold text-bg">
            Simpan
          </button>
        </div>
      </form>
    </Sheet>
  );
}
