import DeleteConfirmationModal from "../../../components/DeleteConfirmationModal";

interface DeleteRouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  routeName?: string;
  isDeleting?: boolean;
}

const DeleteRouteModal: React.FC<DeleteRouteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  routeName,
  isDeleting = false,
}) => {
  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Route"
      itemType="route"
      itemName={routeName}
      isDeleting={isDeleting}
    />
  );
};

export default DeleteRouteModal;
