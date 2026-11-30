import type { FirmRecord } from "@/services/api";

const formatCash = (value?: number | null) =>
  value == null
    ? "-"
    : value.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

const FirmDetailsSection: React.FC<{ firm: FirmRecord }> = ({ firm }) => (
  <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
    <div className="grid gap-3 px-4 py-3 md:grid-cols-2 lg:grid-cols-3">
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Name</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">{firm.name}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Address 1</h2>
        <p className="mt-0.5 whitespace-pre-wrap text-[13px] text-[#17222E]">
          {firm.address_1 || "-"}
        </p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Address 2</h2>
        <p className="mt-0.5 whitespace-pre-wrap text-[13px] text-[#17222E]">
          {firm.address_2 || "-"}
        </p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">PAN No</h2>
        <p className="mt-0.5 uppercase text-[13px] text-[#17222E]">{firm.pan_no}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">GSTN No</h2>
        <p className="mt-0.5 uppercase text-[13px] text-[#17222E]">{firm.gstn_no}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Cash In Hand (Opening)</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">{formatCash(firm.cash_in_hand)}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Short Form</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">{firm.short_form || "-"}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">TAN No</h2>
        <p className="mt-0.5 uppercase text-[13px] text-[#17222E]">{firm.tan_no}</p>
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[#5B6A7A]">Starting Session</h2>
        <p className="mt-0.5 text-[13px] text-[#17222E]">
          {firm.starting_session || "-"}
        </p>
      </div>
    </div>
  </section>
);

export default FirmDetailsSection;
