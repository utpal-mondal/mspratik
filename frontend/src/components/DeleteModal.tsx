import DeleteConfirmationModal from "./DeleteConfirmationModal";

interface DeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  itemCount?: number;
}

export default function DeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Delete",
  message,
  itemCount,
}: DeleteModalProps) {
  const confirmationMessage =
    message ||
    (itemCount && itemCount > 1
      ? `Are you sure you want to delete ${itemCount} items? This action cannot be undone.`
      : "Are you sure you want to delete this item? This action cannot be undone.");

  return (
    <DeleteConfirmationModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title={title}
      message={confirmationMessage}
    />
  );
}
