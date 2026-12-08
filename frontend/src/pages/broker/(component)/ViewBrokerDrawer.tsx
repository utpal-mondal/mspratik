import { useRouter } from "next/router";
import RightDrawer from "@/components/ui/RightDrawer";
import { BrokerRecord } from "@/types/brokers/types";
import BrokerViewDetailsSection from "./BrokerViewDetailsSection";

interface ViewBrokerDrawerProps {
  broker: BrokerRecord | null;
  onClose: () => void;
}

const ViewBrokerDrawer: React.FC<ViewBrokerDrawerProps> = ({ broker, onClose }) => {
  const router = useRouter();

  const handleEdit = () => {
    if (!broker) return;
    onClose();
    void router.push(`/broker/update?id=${broker.id}`);
  };

  return (
    <RightDrawer
      isOpen={broker !== null}
      onClose={onClose}
      title="Broker Details"
      width="w-full max-w-5xl"
      contentClassName="[&_*]:text-[15px]"
      onEdit={broker ? handleEdit : undefined}
      editPermission="broker.edit"
    >
      <div className="p-3">
        {broker && <BrokerViewDetailsSection broker={broker} />}
      </div>
    </RightDrawer>
  );
};

export default ViewBrokerDrawer;
