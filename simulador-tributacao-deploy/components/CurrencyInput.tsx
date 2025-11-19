import React, { useEffect, useState } from 'react';

interface CurrencyInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  tooltip?: string;
  id?: string;
}

// Helper to format value as BRL string while typing
const formatValue = (val: number) => {
  if (isNaN(val)) return '';
  return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  label,
  value,
  onChange,
  placeholder = "0,00",
  tooltip,
  id
}) => {
  const [displayValue, setDisplayValue] = useState('');
  
  // Sync internal display state when external value prop changes (e.g. reset)
  useEffect(() => {
    setDisplayValue(value === 0 ? '' : formatValue(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputValue = e.target.value;
    
    // Remove everything that isn't a digit
    const digits = inputValue.replace(/\D/g, '');
    
    if (digits === '') {
      onChange(0);
      setDisplayValue('');
      return;
    }

    // Convert to number (divide by 100 to handle cents)
    const numberValue = parseInt(digits, 10) / 100;
    
    onChange(numberValue);
    setDisplayValue(formatValue(numberValue));
  };

  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">
        {label}
        {/* Tooltip rendered outside to avoid label nesting issues if tooltip has block elements, 
            but conceptually linked via prop passed to parent */}
      </label>
      <div className="relative rounded-md shadow-sm">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
          <span className="text-slate-500 sm:text-sm">R$</span>
        </div>
        <input
          type="text"
          id={id}
          className="block w-full rounded-md border-slate-300 pl-10 pr-3 py-2 focus:border-blue-500 focus:ring-blue-500 sm:text-sm border bg-white text-slate-900 font-medium shadow-sm"
          placeholder={placeholder}
          value={displayValue}
          onChange={handleChange}
          inputMode="numeric"
        />
      </div>
      {tooltip && <p className="mt-1 text-xs text-slate-500">{tooltip}</p>}
    </div>
  );
};