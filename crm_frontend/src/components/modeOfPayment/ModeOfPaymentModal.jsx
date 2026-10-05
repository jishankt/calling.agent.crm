import React from "react";
import ModeOfPaymentDetail from "./ModeOfPaymentDetails";

export default function ModeOfPaymentModal({
    isOpen,
    onClose,
    onSubmit,
    onSuccess,
    initialData,
    isEditing
}) {
    if (!isOpen) return null;

    return (
        <ModeOfPaymentDetail
            isModal={true}
            onClose={onClose}
            onSuccess={(data) => {
                if (onSubmit) onSubmit(data);
                if (onSuccess) onSuccess(data);
                if (onClose) onClose();
            }}
            initialData={initialData}
            isEditing={isEditing}
        />
    );
}
