import RightDrawer from "@/components/ui/RightDrawer";
import type { BrokerRateChartRecord } from "@/types/broker-rate-chart/types";
import BrokerRateChartDetailsSection from "./BrokerRateChartDetailsSection";

interface ViewBrokerRateChartDrawerProps {
  entry: BrokerRateChartRecord | null;
  onClose: () => void;
  onEdit: (entry: BrokerRateChartRecord) => void;
}

const ViewBrokerRateChartDrawer: React.FC<ViewBrokerRateChartDrawerProps> = ({
  entry,
  onClose,
  onEdit,
}) => (
  <RightDrawer
    isOpen={entry !== null}
    onClose={onClose}
    title="Broker Rate Chart Details"
    width="w-full max-w-2xl"
    contentClassName="[&_*]:text-[15px]"
    onEdit={entry ? () => onEdit(entry) : undefined}
    editPermission="broker-rate-chart.edit"
  >
    <div className="space-y-3 p-3">
      {entry && <BrokerRateChartDetailsSection entry={entry} />}
    </div>
  </RightDrawer>
);

export default ViewBrokerRateChartDrawer;
