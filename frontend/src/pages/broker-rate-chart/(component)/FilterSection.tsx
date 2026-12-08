import { Search, X } from "lucide-react";

interface FilterSectionProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

const FilterSection: React.FC<FilterSectionProps> = ({
  searchQuery,
  onSearchChange,
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5DDE6] px-4 py-4 sm:px-6">
    <div className="text-base font-semibold text-[#0F2A47]">Rate chart entries</div>
    <div className="relative w-full sm:max-w-[320px]">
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
);

export default FilterSection;
