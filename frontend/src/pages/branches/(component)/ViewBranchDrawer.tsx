import RightDrawer from "@/components/ui/RightDrawer";
import type { BranchData } from "@/lib/api";
import BranchDetailsSection from "./BranchDetailsSection";

interface ViewBranchDrawerProps {
  branch: BranchData | null;
  onClose: () => void;
  onEdit: (branch: BranchData) => void;
}

const ViewBranchDrawer: React.FC<ViewBranchDrawerProps> = ({
  branch,
  onClose,
  onEdit,
}) => {
  const handleEdit = () => {
    if (!branch) return;
    onClose();
    onEdit(branch);
  };

  return (
    <RightDrawer
      isOpen={branch !== null}
      onClose={onClose}
      title="Branch Details"
      width="w-full max-w-4xl"
      contentClassName="[&_*]:text-[15px]"
      onEdit={branch ? handleEdit : undefined}
      editPermission="branch.edit"
    >
      <div className="p-3">
        {branch && <BranchDetailsSection branch={branch} />}
      </div>
    </RightDrawer>
  );
};

export default ViewBranchDrawer;
