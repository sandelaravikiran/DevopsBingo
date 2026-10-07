'use client';

import { cn } from '@/lib/utils';

interface PasswordStrengthProps {
  password: string;
}

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const getChecks = (pwd: string) => {
    return {
      length: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      number: /[0-9]/.test(pwd),
      symbol: /[^A-Za-z0-9]/.test(pwd),
    };
  };

  const checks = getChecks(password);
  const passedCount = Object.values(checks).filter(Boolean).length;

  const getStrengthLabel = (count: number) => {
    if (!password) return { label: '', color: 'bg-slate-700', text: 'text-slate-400' };
    if (count <= 1) return { label: 'Weak', color: 'bg-red-500', text: 'text-red-400' };
    if (count === 2) return { label: 'Fair', color: 'bg-orange-500', text: 'text-orange-400' };
    if (count === 3) return { label: 'Good', color: 'bg-yellow-500', text: 'text-yellow-400' };
    return { label: 'Strong', color: 'bg-emerald-500', text: 'text-emerald-400' };
  };

  const strength = getStrengthLabel(passedCount);

  return (
    <div className="space-y-2 mt-2">
      {password && (
        <div className="flex justify-between items-center text-xs">
          <span className="text-slate-400 font-semibold">Password Strength:</span>
          <span className={cn('font-bold', strength.text)}>{strength.label}</span>
        </div>
      )}

      {/* Strength Bar */}
      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden flex gap-0.5">
        {[1, 2, 3, 4].map(idx => (
          <div
            key={idx}
            className={cn(
              'h-full flex-1 transition-all duration-300',
              password && idx <= passedCount ? strength.color : 'bg-slate-800'
            )}
          />
        ))}
      </div>

      {/* Checklist */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3 text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full transition-colors',
              checks.length ? 'bg-emerald-400' : 'bg-slate-600'
            )}
          />
          <span className={checks.length ? 'text-slate-300' : ''}>Min 8 characters</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full transition-colors',
              checks.uppercase ? 'bg-emerald-400' : 'bg-slate-600'
            )}
          />
          <span className={checks.uppercase ? 'text-slate-300' : ''}>Uppercase letter</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full transition-colors',
              checks.number ? 'bg-emerald-400' : 'bg-slate-600'
            )}
          />
          <span className={checks.number ? 'text-slate-300' : ''}>At least one number</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              'w-1.5 h-1.5 rounded-full transition-colors',
              checks.symbol ? 'bg-emerald-400' : 'bg-slate-600'
            )}
          />
          <span className={checks.symbol ? 'text-slate-300' : ''}>Special character</span>
        </div>
      </div>
    </div>
  );
}
