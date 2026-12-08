import { useRouter } from "next/router";
import RightDrawer from "@/components/ui/RightDrawer";
import type { FirmRecord } from "@/services/api";
import FirmDetailsSection from "./FirmDetailsSection";

interface ViewFirmDrawerProps {
  firm: FirmRecord | null;
  onClose: () => void;
}

const ViewFirmDrawer: React.FC<ViewFirmDrawerProps> = ({ firm, onClose }) => {
  const router = useRouter();

  const handleEdit = () => {
    if (!firm) return;
    onClose();
    void router.push(`/firm/update?id=${firm.id}`);
  };

  return (
    <RightDrawer
      isOpen={firm !== null}
      onClose={onClose}
      title="Firm Details"
      width="w-full max-w-4xl"
      contentClassName="[&_*]:text-[15px]"
      onEdit={firm ? handleEdit : undefined}
      editPermission="firm.edit"
    >
      <div className="p-4">
        {firm && <FirmDetailsSection firm={firm} />}
      </div>
    </RightDrawer>
  );
};

export default ViewFirmDrawer;
