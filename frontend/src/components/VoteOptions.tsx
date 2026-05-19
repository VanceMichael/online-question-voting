import { useState } from 'react';
import type { Option } from '../types';

interface Props {
  options: Option[];
  disabled: boolean;
  onSubmit: (optionId: string) => Promise<void>;
  submitting: boolean;
}

export default function VoteOptions({ options, disabled, onSubmit, submitting }: Props) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSubmit = () => {
    if (selected) {
      onSubmit(selected);
    }
  };

  return (
    <div className="space-y-3">
      {options
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((opt) => (
          <label
            key={opt.id}
            className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
              selected === opt.id
                ? 'border-indigo-500 bg-indigo-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input
              type="radio"
              name="vote-option"
              value={opt.id}
              checked={selected === opt.id}
              onChange={() => setSelected(opt.id)}
              disabled={disabled}
              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-gray-800">{opt.content}</span>
          </label>
        ))}
      <button
        onClick={handleSubmit}
        disabled={!selected || disabled || submitting}
        className={`w-full py-2.5 px-4 rounded-lg font-medium text-white transition-all ${
          !selected || disabled || submitting
            ? 'bg-gray-300 cursor-not-allowed'
            : 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800'
        }`}
      >
        {submitting ? 'Submitting...' : disabled ? 'Closed' : 'Submit Vote'}
      </button>
    </div>
  );
}
