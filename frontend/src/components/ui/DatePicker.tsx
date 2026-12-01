"use client";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

interface CustomDatePickerProps {
  id?: string;
  ariaLabel?: string;
  value: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  className?: string;
  minDate?: Date;
  disabled?: boolean;
}

export default function CustomDatePicker({
  id,
  ariaLabel,
  value,
  onChange,
  placeholder = "DD/MM/YYYY",
  className,
  minDate,
  disabled = false,
}: CustomDatePickerProps) {
  return (
    <DatePicker
      id={id}
      ariaLabel={ariaLabel}
      selected={value}
      onChange={onChange}
      dateFormat="dd/MM/yyyy"
      placeholderText={placeholder}
      minDate={minDate}
      disabled={disabled}
      showIcon
      calendarIconClassName="right-2 top-1/2 -translate-y-1/2 text-[#6B7690]"
      wrapperClassName="w-full"
      className={`border rounded-lg px-4 py-2 text-sm w-full outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-[#F1F4F8] !pl-2.5 !pr-10 ${className ?? ""}`}
    />
  );
}
