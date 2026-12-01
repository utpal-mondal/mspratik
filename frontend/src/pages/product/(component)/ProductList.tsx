import { Eye, Package, Pencil, Trash2 } from "lucide-react";
import ActionMenu, { ActionMenuItem } from "@/components/ui/ActionMenu";

export interface ProductItem {
  id: number;
  name: string;
  price: number | string;
}

interface ProductListProps {
  products: ProductItem[];
  loading: boolean;
  onView: (product: ProductItem) => void;
  onEdit: (product: ProductItem) => void;
  onDelete: (product: ProductItem) => void;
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

const thBase =
  "bg-slate-200 text-gray-500 text-left px-4 py-3.5 text-xs font-semibold tracking-[0.07em] uppercase whitespace-nowrap";
const tdBase =
  "px-4 py-3 border-b border-[#E6EBF1] text-[13px] font-medium text-gray-800 whitespace-nowrap";

const ProductList: React.FC<ProductListProps> = ({ products, loading, onView, onEdit, onDelete }) => {
  const actions = (product: ProductItem): ActionMenuItem[] => [
    {
      label: "View",
      icon: Eye,
      permission: "product.view",
      onClick: () => onView(product),
    },
    {
      label: "Edit",
      icon: Pencil,
      permission: "product.edit",
      onClick: () => onEdit(product),
    },
    {
      label: "Delete",
      icon: Trash2,
      permission: "product.delete",
      danger: true,
      onClick: () => onDelete(product),
    },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] border-collapse text-sm [font-variant-numeric:tabular-nums]">
        <thead>
          <tr>
            <th scope="col" className={`${thBase} pl-6`}>
              Action
            </th>
            <th scope="col" className={thBase}>
              Name
            </th>
            <th scope="col" className={`${thBase} pr-6`}>
              Price
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={3} className="px-6 py-10 text-center text-[13px] text-[#5B6A7A]">
                Loading products...
              </td>
            </tr>
          ) : products.length === 0 ? (
            <tr>
              <td colSpan={3} className="px-6 py-12 text-center">
                <Package className="mx-auto h-8 w-8 text-[#C5CFDB]" />
                <p className="mt-2 text-[13px] text-[#5B6A7A]">No products found</p>
              </td>
            </tr>
          ) : (
            products.map((product, index) => (
              <tr
                key={product.id}
                className={`transition-colors hover:bg-[#EAF0F7] ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                }`}
              >
                <td className={`${tdBase} pl-6`}>
                  <ActionMenu items={actions(product)} buttonLabel="Product actions" />
                </td>
                <td className={`${tdBase} font-semibold text-[#0F2A47] capitalize`}>
                  <span
                    className="cursor-pointer hover:underline"
                    onClick={() => onView(product)}
                  >
                    {product.name}
                  </span>
                </td>
                <td className={`${tdBase} !text-blue-600 pr-6`}>
                  {formatPrice(product.price)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProductList;
