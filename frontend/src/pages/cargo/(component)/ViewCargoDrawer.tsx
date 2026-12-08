import RightDrawer from "@/components/ui/RightDrawer";
import { CargoRecord } from "@/types/cargos/types";

interface ViewCargoDrawerProps {
  cargo: CargoRecord | null;
  onClose: () => void;
}

const DetailField = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <p className="text-sm font-semibold text-[#5B6A7A]">{label}</p>
    <p className="mt-0.5 text-[13px] text-[#17222E] capitalize">{value || "-"}</p>
  </div>
);

const ViewCargoDrawer: React.FC<ViewCargoDrawerProps> = ({ cargo, onClose }) => {
  const isActive = cargo?.status === "active";

  return (
    <RightDrawer
      isOpen={cargo !== null}
      onClose={onClose}
      title="Cargo Details"
      width="w-full max-w-xl"
      contentClassName="[&_*]:text-[15px]"
    >
      <div className="p-3">
        {cargo && (
          <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
            <div className="grid grid-cols-1 gap-2 px-3 py-2.5 md:grid-cols-2">
              <DetailField label="Cargo Name" value={cargo.cargo_name} />
              <div>
                <p className="text-sm font-semibold text-[#5B6A7A]">Status</p>
                <p className="mt-0.5">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-[0.02em] capitalize ${
                      isActive
                        ? "bg-[#E2F2EA] text-[#17603E]"
                        : "bg-[#FAE3E3] text-[#9A2626]"
                    }`}
                  >
                    {isActive ? "Active" : "Deactive"}
                  </span>
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </RightDrawer>
  );
};

export default ViewCargoDrawer;
