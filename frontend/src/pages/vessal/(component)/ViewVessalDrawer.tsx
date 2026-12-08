import RightDrawer from "@/components/ui/RightDrawer";
import type { VessalItem } from "./VessalList";

interface ViewVessalDrawerProps {
  vessal: VessalItem | null;
  onClose: () => void;
  onEdit: (vessal: VessalItem) => void;
}

const formatPrice = (value?: number | string) => {
  if (value === undefined || value === null || value === "") return "-";
  const num = Number(value);
  if (isNaN(num)) return value;
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const ViewVessalDrawer: React.FC<ViewVessalDrawerProps> = ({
  vessal,
  onClose,
  onEdit,
}) => {
  const handleEdit = () => {
    if (!vessal) return;
    onClose();
    onEdit(vessal);
  };

  return (
    <RightDrawer
      isOpen={vessal !== null}
      onClose={onClose}
      title="Vessal Details"
      width="w-full max-w-md"
      contentClassName="[&_*]:text-[15px]"
      onEdit={vessal ? handleEdit : undefined}
      editPermission="vessel.edit"
    >
      <div className="p-3">
        {vessal && (
          <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
            <div className="grid grid-cols-1 gap-2 px-3 py-2.5 md:grid-cols-2">
              <div>
                <h2 className="text-sm font-semibold text-[#5B6A7A]">Name</h2>
                <p className="mt-0.5 text-[13px] capitalize text-[#17222E]">
                  {vessal.name}
                </p>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-[#5B6A7A]">Price</h2>
                <p className="mt-0.5 text-[13px] text-blue-600">
                  {formatPrice(vessal.price)}
                </p>
              </div>
            </div>
          </section>
        )}
      </div>
    </RightDrawer>
  );
};

export default ViewVessalDrawer;
