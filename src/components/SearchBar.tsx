import { type ReactNode, useId, useState } from 'react';
import type { Units } from '../types';

interface SearchBarProps {
  onSearch: (query: { cityName: string; units: Units }) => void;
  disabled?: boolean;
}

interface FormFieldProps {
  id: string;
  label: string;
  children: ReactNode;
}

const UNIT_OPTIONS: ReadonlyArray<{ value: Units; label: string }> = [
  { value: 'metric', label: '°C (Metric)' },
  { value: 'imperial', label: '°F (Imperial)' },
];

function parseUnits(value: string): Units {
  return value === 'imperial' ? 'imperial' : 'metric';
}

function FormField({ id, label, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

export function SearchBar({ onSearch, disabled = false }: SearchBarProps) {
  const [cityName, setCityName] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const cityInputId = useId();
  const unitsSelectId = useId();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedCity = cityName.trim();
    if (!trimmedCity) return;

    onSearch({ cityName: trimmedCity, units });
    setCityName('');
  };

  return (
    <form onSubmit={handleSubmit}>
      <FormField id={cityInputId} label="City name">
        <input
          id={cityInputId}
          type="text"
          value={cityName}
          onChange={(e) => setCityName(e.target.value)}
          placeholder="Enter city (e.g., Minsk)"
          disabled={disabled}
        />
      </FormField>

      <FormField id={unitsSelectId} label="Measurement units">
        <select
          id={unitsSelectId}
          value={units}
          onChange={(e) => setUnits(parseUnits(e.target.value))}
          disabled={disabled}
        >
          {UNIT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </FormField>

      <button type="submit" disabled={disabled || !cityName.trim()}>
        Search
      </button>
    </form>
  );
}
