import { useRouter } from "next/router";
import RightDrawer from "@/components/ui/RightDrawer";
import { PumpRecord } from "@/types/pumps/types";
import ViewPumpDetailsSection from "./ViewPumpDetailsSection";

interface ViewPumpDrawerProps {
  pump: PumpRecord | null;
  onClose: () => void;
}

const ViewPumpDrawer: React.FC<ViewPumpDrawerProps> = ({ pump, onClose }) => {
  const router = useRouter();

  const handleEdit = () => {
    if (!pump) return;
    onClose();
    void router.push(`/pump/update?id=${pump.id}`);
  };

  return (
    <RightDrawer
      isOpen={pump !== null}
      onClose={onClose}
      title="Pump Details"
      width="w-full max-w-5xl"
      contentClassName="[&_*]:text-[15px]"
      onEdit={pump ? handleEdit : undefined}
      editPermission="pump.edit"
    >
      <div className="p-3">
        {pump && <ViewPumpDetailsSection pump={pump} />}
      </div>
    </RightDrawer>
  );
};

export default ViewPumpDrawer;
