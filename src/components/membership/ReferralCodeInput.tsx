
import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { UserCheck } from 'lucide-react';

interface ReferralCodeInputProps {
  showReferralField: boolean;
  toggleReferralField: () => void;
  referralCode: string;
  setReferralCode: (value: string) => void;
  validationError: string;
  validateReferralCode: (code: string) => Promise<boolean>;
}

export const ReferralCodeInput = ({
  showReferralField,
  toggleReferralField,
  referralCode,
  setReferralCode,
  validationError,
  validateReferralCode
}: ReferralCodeInputProps) => {
  return (
    <div>
      <div className="flex items-center justify-between">
        <Label htmlFor="referral-code">推荐码 (可选)</Label>
        <button 
          type="button"
          onClick={toggleReferralField}
          className="text-xs text-primary hover:underline flex items-center gap-1"
        >
          {showReferralField ? '隐藏' : '添加推荐码'}
          <UserCheck className={`h-3 w-3 ${showReferralField ? 'text-green-500' : 'text-primary'}`} />
        </button>
      </div>
      
      {showReferralField && (
        <div className="mt-1">
          <Input
            id="referral-code"
            placeholder="输入5位推荐码，获得5000字奖励"
            value={referralCode}
            onChange={(e) => {
              setReferralCode(e.target.value);
            }}
            onBlur={() => referralCode && validateReferralCode(referralCode)}
            className={validationError ? 'border-red-500' : ''}
          />
          {validationError && (
            <p className="text-xs text-red-500 mt-1">{validationError}</p>
          )}
        </div>
      )}
    </div>
  );
};
