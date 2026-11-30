import type { ConsignorRecord } from "@/services/api";

const ConsignorDetailsSection: React.FC<{ consignor: ConsignorRecord }> = ({
  consignor,
}) => (
  <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
    <div className="grid gap-3 px-4 py-3 md:grid-cols-2 lg:grid-cols-3">
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Consignor Name</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">{consignor.name}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Address</h2>
        <p className="mt-0.5 whitespace-pre-wrap text-[13px] text-[#17222E]">
          {consignor.address || "-"}
        </p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Email</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">{consignor.email || "-"}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Mobile Number</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">
          {consignor.phone_number || "-"}
        </p>
      </div>
    </div>
  </section>
);

export default ConsignorDetailsSection;
