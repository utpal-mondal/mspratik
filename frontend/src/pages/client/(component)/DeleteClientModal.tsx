import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  clientName?: string;
  isDeleting?: boolean;
}

const DeleteClientModal: React.FC<DeleteClientModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  clientName,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Client"
      itemType="client"
      itemName={clientName}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteClientModal;
