import { Search, X } from "lucide-react";
import DateRangePicker, { type DateRange } from "@/components/ui/DateRangePicker";

interface FilterSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  dateRange: DateRange | null;
  onDateRangeChange: (range: DateRange | null) => void;
}

const FilterSection: React.FC<FilterSectionProps> = ({
  searchQuery,
  onSearchChange,
  dateRange,
  onDateRangeChange,
}) => (
  <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#D5DDE6] px-4 py-4 sm:px-6">
    <div className="text-base font-semibold text-[#0F2A47]">Rate chart entries</div>
    <div className="flex w-full flex-wrap gap-3 sm:w-auto">
      <div className="w-full sm:w-72">
        <label className="mb-1 block text-sm font-bold text-[#3B4957]">Date Range</label>
        <DateRangePicker
          value={dateRange}
          onChange={onDateRangeChange}
          align="right"
          className="w-full"
          height={40}
        />
      </div>
      <div className="relative w-full sm:w-80">
        <label className="mb-1 block text-sm font-bold text-[#3B4957]">Search</label>
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7B8896]"
            size={14}
          />
          <input
            type="search"
            placeholder="Search client, product, or location..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-10 w-full rounded border border-[#C5CFDB] bg-white pl-9 pr-8 text-[13px] text-[#17222E] placeholder-[#7B8896] focus:border-[#0F2A47] focus:outline-none focus:ring-2 focus:ring-[#0F2A47]/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#7B8896] transition-colors hover:text-[#3B4957]"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  </div>
);

export default FilterSection;
