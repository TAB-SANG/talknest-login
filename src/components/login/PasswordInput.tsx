
import React from 'react';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  show: boolean;
  setShow: (val: boolean) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

const PasswordInput: React.FC<PasswordInputProps> = ({ value, onChange, show, setShow, placeholder, required, className }) => (
  <div className="relative flex items-center">
    <Input
      type={show ? 'text' : 'password'}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required={required}
      className={`h-12 pr-12 rounded-xl border-gray-200 shadow-sm focus:border-[#8a4fff] bg-gray-50 placeholder:text-[15px] placeholder:font-medium placeholder:text-gray-500 ${className || ""}`}
    />
    <button
      type="button"
      tabIndex={-1}
      onClick={() => setShow(!show)}
      style={{
        position: "absolute",
        right: 14,
        top: "50%",
        transform: "translateY(-50%)",
        padding: 0,
        background: "none",
        lineHeight: "normal",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "36px",
        width: "36px",
        borderRadius: "50%",
      }}
      className="transition focus:ring-2 focus:ring-[#8a4fff] text-gray-400 hover:text-[#8a4fff] hover:bg-[#f4f0ff]"
      aria-label={show ? '隐藏密码' : '显示密码'}
    >
      {show
        ? <EyeOff className="w-[22px] h-[22px]" />
        : <Eye className="w-[22px] h-[22px]" />}
    </button>
  </div>
);

export default PasswordInput;
