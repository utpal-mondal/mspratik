import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  branchName?: string;
  isDeleting?: boolean;
}

const DeleteBranchModal: React.FC<DeleteBranchModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  branchName,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Branch"
      itemType="branch"
      itemName={branchName}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteBranchModal;
