import RightDrawer from "@/components/ui/RightDrawer";
import type { ConsignorRecord } from "@/services/api";
import ConsignorDetailsSection from "./ConsignorDetailsSection";

interface ViewConsignorDrawerProps {
  consignor: ConsignorRecord | null;
  onClose: () => void;
  onEdit: (consignor: ConsignorRecord) => void;
}

const ViewConsignorDrawer: React.FC<ViewConsignorDrawerProps> = ({
  consignor,
  onClose,
  onEdit,
}) => {
  const handleEdit = () => {
    if (!consignor) return;
    onClose();
    onEdit(consignor);
  };

  return (
    <RightDrawer
      isOpen={consignor !== null}
      onClose={onClose}
      title="Consignor Details"
      width="w-full max-w-3xl"
      contentClassName="[&_*]:text-[15px]"
      onEdit={consignor ? handleEdit : undefined}
      editPermission="consignor.edit"
    >
      <div className="p-3">
        {consignor && <ConsignorDetailsSection consignor={consignor} />}
      </div>
    </RightDrawer>
  );
};

export default ViewConsignorDrawer;
