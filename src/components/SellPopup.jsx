import React, { useState } from 'react';

const SellPopup = ({ symbol, onClose, onConfirm }) => {
  const [quantity, setQuantity] = useState('');

  const handleConfirm = () => {
    const num = Number(quantity);
    if (!num || num <= 0) {
      alert('Enter a valid quantity');
      return;
    }
    onConfirm(num);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded p-6 w-80 shadow">
        <h2 className="text-lg font-semibold mb-3">Sell {symbol}</h2>
        <input
          type="number"
          min="1"
          value={quantity}
          onChange={(e) => {
            const val = e.target.value;
            if (val === '') {
              setQuantity('');
            } else {
              const num = Number(val);
              if (num >= 0) setQuantity(num);
            }
          }}
          className="w-full border px-3 py-2 rounded mb-4"
          placeholder="Quantity"
        />
        <div className="flex justify-end gap-3">
          <button className="px-4 py-2 bg-gray-300 rounded" onClick={onClose}>
            Cancel
          </button>
          <button className="px-4 py-2 bg-red-500 text-white rounded" onClick={handleConfirm}>
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default SellPopup;
