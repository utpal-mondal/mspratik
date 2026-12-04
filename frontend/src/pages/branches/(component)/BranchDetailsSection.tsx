import type { BranchData } from "@/lib/api";

const BranchDetailsSection: React.FC<{ branch: BranchData }> = ({ branch }) => (
  <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
    <div className="grid grid-cols-2 gap-2 px-3 py-2.5 sm:grid-cols-3">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Branch Name</h2>
        <p className="mt-0.5 break-words text-[13px] text-[#17222E]">{branch.name}</p>
      </div>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Head</h2>
        <p className="mt-0.5 break-words text-[13px] text-[#17222E]">{branch.head}</p>
      </div>
      <div className="col-span-2 min-w-0 sm:col-span-1">
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Address</h2>
        <p className="mt-0.5 break-words whitespace-pre-wrap text-[13px] text-[#17222E]">
          {branch.address}
        </p>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2 px-3 py-2.5 md:grid-cols-2 lg:grid-cols-3">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Phone Number</h2>
        <p className="mt-0.5 break-words text-[13px] text-[#17222E]">
          {branch.phone_number || "-"}
        </p>
      </div>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Email</h2>
        <p className="mt-0.5 break-words text-[13px] text-[#17222E]">{branch.email || "-"}</p>
      </div>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Latitude</h2>
        <p className="mt-0.5 break-words text-[13px] text-[#17222E]">
          {branch.latitude?.toFixed(7) ?? "-"}
        </p>
      </div>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Longitude</h2>
        <p className="mt-0.5 break-words text-[13px] text-[#17222E]">
          {branch.longitude?.toFixed(7) ?? "-"}
        </p>
      </div>
    </div>
  </section>
);

export default BranchDetailsSection;
