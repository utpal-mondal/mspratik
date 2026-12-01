import { Eye, Pencil, Trash2, Users } from "lucide-react";
import ActionMenu, { ActionMenuItem } from "@/components/ui/ActionMenu";
import { ClientRecord } from "@/types/clients/types";

interface ClientTableProps {
  clients: ClientRecord[];
  loading: boolean;
  onView: (clientId: number) => void;
  onDelete: (client: ClientRecord) => void;
}

const thBase =
  "bg-slate-200 text-gray-500 text-left px-4 py-3.5 text-xs font-semibold tracking-[0.07em] uppercase whitespace-nowrap";
const tdBase =
  "px-4 py-3 border-b border-[#E6EBF1] text-[13px] font-medium text-gray-800 whitespace-nowrap";

const ClientTable: React.FC<ClientTableProps> = ({
  clients,
  loading,
  onView,
  onDelete,
}) => {
  const actions = (client: ClientRecord): ActionMenuItem[] => [
    {
      label: "View",
      icon: Eye,
      permission: "client.view",
      onClick: () => onView(client.id),
    },
    {
      label: "Edit",
      icon: Pencil,
      permission: "client.edit",
      href: `/client/update?id=${client.id}`,
    },
    {
      label: "Delete",
      icon: Trash2,
      permission: "client.delete",
      danger: true,
      onClick: () => onDelete(client),
    },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-sm [font-variant-numeric:tabular-nums]">
        <thead>
          <tr>
            <th scope="col" className={`${thBase} pl-6`}>
              Action
            </th>
            <th scope="col" className={thBase}>
              Name
            </th>
            <th scope="col" className={thBase}>
              Contact NO
            </th>
            <th scope="col" className={thBase}>
              Email ID
            </th>
            <th scope="col" className={`${thBase} pr-6`}>
              Contact Person Name
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={5} className="px-6 py-10 text-center text-[13px] text-[#5B6A7A]">
                Loading clients...
              </td>
            </tr>
          ) : clients.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-12 text-center">
                <Users className="mx-auto h-8 w-8 text-[#C5CFDB]" />
                <p className="mt-2 text-[13px] text-[#5B6A7A]">No clients found</p>
              </td>
            </tr>
          ) : (
            clients.map((client, index) => (
              <tr
                key={client.id}
                className={`transition-colors hover:bg-[#EAF0F7] ${
                  index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                }`}
              >
                <td className={`${tdBase} pl-6`}>
                  <ActionMenu items={actions(client)} buttonLabel="Client actions" />
                </td>
                <td className={`${tdBase} font-semibold text-[#0F2A47]`}>
                  <span
                    className="capitalize cursor-pointer hover:underline"
                    onClick={() => onView(client.id)}
                  >
                    {client.client_name}
                  </span>
                </td>
                <td className={`${tdBase} !text-blue-600`}>{client.contact_no || "-"}</td>
                <td className={tdBase}>{client.email_id || "-"}</td>
                <td className={`${tdBase} capitalize pr-6`}>
                  {client.contact_person || "-"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ClientTable;
