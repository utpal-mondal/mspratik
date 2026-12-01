import { Ship, Eye, Pencil, Trash2 } from "lucide-react";
import ActionMenu, { ActionMenuItem } from "@/components/ui/ActionMenu";

export interface VessalItem {
  id: number;
  name: string;
  price: number | string;
}

interface VessalListProps {
  vessals: VessalItem[];
  loading: boolean;
  onView: (vessal: VessalItem) => void;
  onEdit: (vessal: VessalItem) => void;
  onDelete: (vessal: VessalItem) => void;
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

const VessalList: React.FC<VessalListProps> = ({ vessals, loading, onView, onEdit, onDelete }) => {
  const actions = (vessal: VessalItem): ActionMenuItem[] => [
    {
      label: "View",
      icon: Eye,
      permission: "vessel.view",
      onClick: () => onView(vessal),
    },
    {
      label: "Edit",
      icon: Pencil,
      permission: "vessel.edit",
      onClick: () => onEdit(vessal),
    },
    {
      label: "Delete",
      icon: Trash2,
      permission: "vessel.delete",
      danger: true,
      onClick: () => onDelete(vessal),
    },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] border-collapse text-sm [font-variant-numeric:tabular-nums]">
        <thead>
          <tr>
            <th scope="col" className={`${thBase} pr-6`}>
              Action
            </th>
            <th scope="col" className={thBase}>
              Name
            </th>
            <th scope="col" className={thBase}>
              Price
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={3} className="px-6 py-10 text-center text-[13px] text-[#5B6A7A]">
                Loading vessals...
              </td>
            </tr>
          ) : vessals.length === 0 ? (
            <tr>
              <td colSpan={3} className="px-6 py-12 text-center">
                <Ship className="mx-auto h-8 w-8 text-[#C5CFDB]" />
                <p className="mt-2 text-[13px] text-[#5B6A7A]">No vessals found</p>
              </td>
            </tr>
          ) : (
            vessals.map((vessal, index) => (
              <tr
                key={vessal.id}
                className={`transition-colors hover:bg-[#EAF0F7] ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                }`}
              >
                <td className={`${tdBase} pr-6`}>
                  <ActionMenu items={actions(vessal)} buttonLabel="Vessal actions" />
                </td>
                <td className={`${tdBase} font-semibold text-[#0F2A47] capitalize`}>
                  {vessal.name}
                </td>
                <td className={`${tdBase} !text-blue-600`}>
                  {formatPrice(vessal.price)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default VessalList;
