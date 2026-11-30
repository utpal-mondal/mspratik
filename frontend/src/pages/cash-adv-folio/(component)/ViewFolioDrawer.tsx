import RightDrawer from "@/components/ui/RightDrawer";
import type { FolioData } from "@/lib/api";

interface ViewFolioDrawerProps {
  folio: FolioData | null;
  onClose: () => void;
}

const formatINR = (value: number | null) =>
  value == null
    ? "-"
    : value.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

const formatDisplayDate = (value: string) => {
  const dateOnly = value.slice(0, 10);
  const date = new Date(`${dateOnly}T12:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const FolioDetail = ({ label, value }: { label: string; value: string }) => (
  <div>
    <h2 className="text-sm font-semibold text-[#5B6A7A]">{label}</h2>
    <p className="mt-0.5 whitespace-pre-wrap text-[13px] text-[#17222E]">{value}</p>
  </div>
);

const ViewFolioDrawer: React.FC<ViewFolioDrawerProps> = ({ folio, onClose }) => (
  <RightDrawer
    isOpen={folio !== null}
    onClose={onClose}
    title="Folio Details"
    width="w-full max-w-3xl"
  >
    <div className="p-3">
      {folio && (
        <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
          <div className="grid grid-cols-1 gap-2 px-3 py-2.5 md:grid-cols-2 lg:grid-cols-3">
            <FolioDetail label="Folio No" value={folio.folio_no} />
            <FolioDetail label="Folio Date" value={formatDisplayDate(folio.date)} />
            <FolioDetail label="Branch" value={folio.branch.name} />
            <FolioDetail label="Folio Type" value={folio.folio_type} />
            <FolioDetail label="Amount" value={formatINR(folio.amount)} />
            <FolioDetail label="Bank Amount" value={formatINR(folio.bank_payment)} />
            <FolioDetail label="Remark" value={folio.remark || "-"} />
            <FolioDetail label="No Of Trips" value={String(folio.no_of_trips)} />
          </div>
        </section>
      )}
    </div>
  </RightDrawer>
);

export default ViewFolioDrawer;
