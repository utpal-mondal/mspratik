import { Eye, Package, Power } from "lucide-react";
import ActionMenu, { ActionMenuItem } from "@/components/ui/ActionMenu";
import { CargoRecord } from "@/types/cargos/types";

interface CargoTableProps {
  cargos: CargoRecord[];
  loading: boolean;
  statusUpdating: number | null;
  onView: (cargo: CargoRecord) => void;
  onToggleStatus: (cargo: CargoRecord) => void;
}

const thBase =
  "bg-slate-200 text-gray-500 text-left px-4 py-3.5 text-xs font-semibold tracking-[0.07em] uppercase whitespace-nowrap";
const tdBase =
  "px-4 py-3 border-b border-[#E6EBF1] text-[13px] font-medium text-gray-800 whitespace-nowrap";

const CargoTable: React.FC<CargoTableProps> = ({
  cargos,
  loading,
  statusUpdating,
  onView,
  onToggleStatus,
}) => {
  const actions = (cargo: CargoRecord): ActionMenuItem[] => [
    {
      label: "View",
      icon: Eye,
      permission: "cargo.view",
      onClick: () => onView(cargo),
    },
    {
      label: cargo.status === "active" ? "Deactivate" : "Activate",
      icon: Power,
      permission: "cargo.edit",
      onClick: () => onToggleStatus(cargo),
      disabled: statusUpdating === cargo.id,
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
              Cargo Name
            </th>
            <th scope="col" className={`${thBase} pr-6`}>
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={3} className="px-6 py-10 text-center text-[13px] text-[#5B6A7A]">
                Loading cargo...
              </td>
            </tr>
          ) : cargos.length === 0 ? (
            <tr>
              <td colSpan={3} className="px-6 py-12 text-center">
                <Package className="mx-auto h-8 w-8 text-[#C5CFDB]" />
                <p className="mt-2 text-[13px] text-[#5B6A7A]">No cargo found</p>
              </td>
            </tr>
          ) : (
            cargos.map((cargo, index) => {
              const isActive = cargo.status === "active";
              return (
                <tr
                  key={cargo.id}
                  className={`transition-colors hover:bg-[#EAF0F7] ${
                    index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                  }`}
                >
                  <td className={`${tdBase} pl-6`}>
                    <ActionMenu items={actions(cargo)} buttonLabel="Cargo actions" />
                  </td>
                  <td className={`${tdBase} font-semibold text-[#0F2A47] capitalize`}>
                    <span
                      className="cursor-pointer hover:underline"
                      onClick={() => onView(cargo)}
                    >
                      {cargo.cargo_name}
                    </span>
                  </td>
                  <td className={`${tdBase} pr-6`}>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-[0.02em] capitalize ${
                        isActive
                          ? "bg-[#E2F2EA] text-[#17603E]"
                          : "bg-[#FAE3E3] text-[#9A2626]"
                      }`}
                    >
                      {isActive ? "Active" : "Deactive"}
                    </span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default CargoTable;
