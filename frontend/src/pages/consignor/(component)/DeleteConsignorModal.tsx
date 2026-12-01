import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteConsignorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  consignorName?: string;
  isDeleting?: boolean;
}

const DeleteConsignorModal: React.FC<DeleteConsignorModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  consignorName,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Consignor"
      itemType="consignor"
      itemName={consignorName}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteConsignorModal;
