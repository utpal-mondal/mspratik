import RightDrawer from "@/components/ui/RightDrawer";
import type { ClientRateChartRecord } from "@/types/client-rate-chart/types";
import ClientRateChartDetailsSection from "./ClientRateChartDetailsSection";

interface ViewClientRateChartDrawerProps {
  entry: ClientRateChartRecord | null;
  onClose: () => void;
  onEdit: (entry: ClientRateChartRecord) => void;
}

const ViewClientRateChartDrawer: React.FC<ViewClientRateChartDrawerProps> = ({
  entry,
  onClose,
  onEdit,
}) => (
  <RightDrawer
    isOpen={entry !== null}
    onClose={onClose}
    title="Client Rate Chart Details"
    width="w-full max-w-2xl"
    contentClassName="[&_*]:text-[15px]"
    onEdit={entry ? () => onEdit(entry) : undefined}
    editPermission="client-rate-chart.edit"
  >
    <div className="space-y-3 p-3">
      {entry && <ClientRateChartDetailsSection entry={entry} />}
    </div>
  </RightDrawer>
);

export default ViewClientRateChartDrawer;
