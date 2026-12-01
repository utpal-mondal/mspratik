import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  companyName?: string;
  isDeleting?: boolean;
}

const DeleteCompanyModal: React.FC<DeleteCompanyModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  companyName,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Company"
      itemType="company"
      itemName={companyName}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteCompanyModal;
