import type { PointData } from "@/lib/api";

const PointDetailsSection: React.FC<{ point: PointData }> = ({ point }) => (
  <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
    <div className="grid gap-3 px-4 py-3 md:grid-cols-2 lg:grid-cols-3">
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Name</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">{point.name}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Contact Person</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">{point.contact_person || "-"}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Contact Person Mobile No</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">
          {point.contact_person_mobile_no || "-"}
        </p>
      </div>
    </div>
  </section>
);

export default PointDetailsSection;
