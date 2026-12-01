import SharedDeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  userName?: string;
  isDeleting?: boolean;
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  userName,
  isDeleting = false
}) => {
  return (
    <SharedDeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete User"
      itemType="user"
      itemName={userName}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteConfirmationModal;
