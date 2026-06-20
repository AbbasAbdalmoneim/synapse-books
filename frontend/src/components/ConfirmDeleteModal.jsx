const ConfirmDeleteModal = ({ isOpen, itemName, itemType, onConfirm, onCancel }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
      <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 className="text-xl font-display font-bold text-text mb-2 text-center">Confirm Deletion</h3>
        <p className="text-text2 text-sm text-center mb-6">
          Are you sure you want to delete {itemType} <span className="font-bold text-purple-500">{itemName}</span>? This action cannot be undone.
        </p>
        <div className="flex items-center gap-4 justify-center">
          <button onClick={onCancel} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
          <button onClick={onConfirm} className="px-6 py-2 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-500/20">Yes, Delete</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
