import RightDrawer from "@/components/ui/RightDrawer";
import type { ProductItem } from "./ProductList";

interface ViewProductDrawerProps {
  product: ProductItem | null;
  onClose: () => void;
  onEdit: (product: ProductItem) => void;
}

const formatPrice = (value?: number | string) => {
  if (value === undefined || value === null || value === "") return "-";
  const num = Number(value);
  if (isNaN(num)) return String(value);
  return num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const DetailField = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div>
    <p className="text-sm font-semibold text-[#5B6A7A]">{label}</p>
    <p className="mt-0.5 text-[13px] text-[#17222E] capitalize">{value || "-"}</p>
  </div>
);

const ViewProductDrawer: React.FC<ViewProductDrawerProps> = ({
  product,
  onClose,
  onEdit,
}) => {
  return (
    <RightDrawer
      isOpen={product !== null}
      onClose={onClose}
      title="Product Details"
      width="w-full max-w-xl"
      contentClassName="[&_*]:text-[15px]"
      editPermission="product.edit"
      onEdit={
        product
          ? () => {
              onEdit(product);
            }
          : undefined
      }
    >
      <div className="p-3">
        {product && (
          <section className="overflow-hidden rounded-md border border-[#D5DDE6] bg-white shadow-[0_1px_2px_rgba(15,42,71,0.06),0_4px_16px_rgba(15,42,71,0.04)]">
            <div className="grid grid-cols-1 gap-2 px-3 py-2.5 md:grid-cols-2">
              <DetailField label="Name" value={product.name} />
              <DetailField label="Price" value={formatPrice(product.price)} />
            </div>
          </section>
        )}
      </div>
    </RightDrawer>
  );
};

export default ViewProductDrawer;
