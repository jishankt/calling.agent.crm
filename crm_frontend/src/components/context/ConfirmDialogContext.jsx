import React, { createContext, useContext, useState, useCallback } from 'react';

const ConfirmDialogContext = createContext(null);

export const useConfirm = () => {
    const context = useContext(ConfirmDialogContext);
    if (!context) {
        throw new Error('useConfirm must be used within a ConfirmDialogProvider');
    }
    return context;
};

export const ConfirmDialogProvider = ({ children }) => {
    const [dialogConfig, setDialogConfig] = useState(null);

    const confirm = useCallback((options) => {
        return new Promise((resolve) => {
            setDialogConfig({
                ...options,
                onConfirm: () => {
                    resolve(true);
                    setDialogConfig(null);
                },
                onCancel: () => {
                    resolve(false);
                    setDialogConfig(null);
                }
            });
        });
    }, []);

    const handleBackdropClick = (e) => {
        if (e.target === e.currentTarget && dialogConfig?.onCancel) {
            dialogConfig.onCancel();
        }
    };

    const [acknowledgedDocs, setAcknowledgedDocs] = useState(new Set());

    const confirmSubmit = useCallback((documentId) => {
        // If this document was already acknowledged, resolve true immediately to submit
        if (documentId && acknowledgedDocs.has(documentId)) {
            return Promise.resolve(true);
        }

        return new Promise((resolve) => {
            setDialogConfig({
                title: "Submit Document",
                message: `Once submitted, this document ${documentId ? `(${documentId}) ` : ''}will be locked and you cannot edit it further. Are you sure you want to proceed?`,
                confirmText: "Yes",
                cancelText: "Cancel",
                type: "submit",
                onConfirm: () => {
                    if (documentId) {
                        setAcknowledgedDocs(prev => new Set(prev).add(documentId));
                    }
                    resolve(false); // Return false so it does NOT submit on the first click
                    setDialogConfig(null);
                },
                onCancel: () => {
                    resolve(false);
                    setDialogConfig(null);
                }
            });
        });
    }, [acknowledgedDocs]);

    return (
        <ConfirmDialogContext.Provider value={{ confirm, confirmSubmit }}>
            {children}

            {dialogConfig && (
                <>
                    <style>{`
            @keyframes _cd_fadeIn {
              from { opacity: 0; backdrop-filter: blur(0px); }
              to { opacity: 1; backdrop-filter: blur(4px); }
            }
            @keyframes _cd_slideUp {
              from { opacity: 0; transform: translateY(20px) scale(0.96); }
              to { opacity: 1; transform: translateY(0) scale(1); }
            }
            .cd-backdrop {
              position: fixed; inset: 0; background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(4px);
              display: flex; align-items: center; justify-content: center; z-index: 999999;
              animation: _cd_fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; padding: 20px;
            }
            .cd-modal {
              background: #ffffff; border-radius: 16px; width: 100%; max-width: 440px;
              box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(226, 232, 240, 0.8);
              overflow: hidden; animation: _cd_slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }
            .cd-content {
              padding: 32px 28px;
            }
            .cd-header {
              display: flex;
              align-items: flex-start;
              gap: 16px;
              margin-bottom: 12px;
            }
            .cd-icon {
              flex-shrink: 0;
              width: 48px;
              height: 48px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .cd-icon.warning { background: #fffbeb; color: #d97706; }
            .cd-icon.danger { background: #fef2f2; color: #dc2626; }
            .cd-icon.info { background: #eff6ff; color: #2563eb; }
            
            .cd-title {
              font-size: 18px;
              font-weight: 600;
              color: #0f172a;
              margin: 0 0 8px 0;
              padding-top: 4px;
            }
            .cd-message {
              font-size: 14px;
              color: #475569;
              line-height: 1.5;
              margin: 0;
            }
            .cd-actions {
              display: flex;
              gap: 12px;
              padding: 16px 24px;
              background: #f8fafc;
              border-top: 1px solid #e2e8f0;
              justify-content: flex-end;
            }
            .cd-btn {
              padding: 10px 18px;
              border-radius: 8px;
              font-size: 14px;
              font-weight: 500;
              cursor: pointer;
              transition: all 0.2s;
              border: none;
              outline: none;
            }
            .cd-btn-cancel {
              background: #ffffff;
              color: #475569;
              border: 1px solid #cbd5e1;
            }
            .cd-btn-cancel:hover {
              background: #f1f5f9;
              color: #0f172a;
            }
            .cd-btn-confirm {
              background: #0f172a;
              color: #ffffff;
            }
            .cd-btn-confirm:hover {
              background: #1e293b;
              box-shadow: 0 4px 12px rgba(15, 23, 42, 0.2);
            }
            .cd-btn-confirm.warning { background: #d97706; }
            .cd-btn-confirm.warning:hover { background: #b45309; }
            .cd-btn-confirm.danger { background: #dc2626; }
            .cd-btn-confirm.danger:hover { background: #b91c1c; }
            .cd-btn-confirm.info { background: #2563eb; }
            .cd-btn-confirm.info:hover { background: #1d4ed8; }
            .cd-btn-confirm.success { background: #059669; }
            .cd-btn-confirm.success:hover { background: #047857; }
            .cd-icon.success { background: #d1fae5; color: #059669; }
            .cd-btn-confirm.submit { background: #099268; }
            .cd-btn-confirm.submit:hover { background: #087f5b; box-shadow: 0 4px 12px rgba(9, 146, 104, 0.2); }
            .cd-icon.submit { background: #e6fcf5; color: #099268; }
          `}</style>

                    <div className="cd-backdrop" onClick={handleBackdropClick}>
                        <div className="cd-modal" onClick={e => e.stopPropagation()}>
                            <div className="cd-content">
                                <div className="cd-header">
                                    <div className={`cd-icon ${dialogConfig.type || 'info'}`}>
                                        {dialogConfig.type === 'submit' && (
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                                            </svg>
                                        )}
                                        {dialogConfig.type === 'warning' && (
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                                <line x1="12" y1="9" x2="12" y2="13" />
                                                <line x1="12" y1="17" x2="12.01" y2="17" />
                                            </svg>
                                        )}
                                        {dialogConfig.type === 'danger' && (
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="12" cy="12" r="10" />
                                                <line x1="15" y1="9" x2="9" y2="15" />
                                                <line x1="9" y1="9" x2="15" y2="15" />
                                            </svg>
                                        )}
                                        {(!dialogConfig.type || dialogConfig.type === 'info' || dialogConfig.type === 'success') && (
                                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                {dialogConfig.type === 'success' ? (
                                                    <>
                                                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                                                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                                                    </>
                                                ) : (
                                                    <>
                                                        <circle cx="12" cy="12" r="10" />
                                                        <line x1="12" y1="16" x2="12" y2="12" />
                                                        <line x1="12" y1="8" x2="12.01" y2="8" />
                                                    </>
                                                )}
                                            </svg>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="cd-title">{dialogConfig.title || 'Confirm Action'}</h3>
                                        <p className="cd-message">{dialogConfig.message || 'Are you sure you want to proceed?'}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="cd-actions">
                                {dialogConfig.cancelText !== null && (
                                    <button
                                        className="cd-btn cd-btn-cancel"
                                        onClick={dialogConfig.onCancel}
                                    >
                                        {dialogConfig.cancelText || 'Cancel'}
                                    </button>
                                )}
                                <button
                                    className={`cd-btn cd-btn-confirm ${dialogConfig.type || 'info'} ${dialogConfig.type === 'success' ? 'success' : ''}`}
                                    onClick={dialogConfig.onConfirm}
                                >
                                    {dialogConfig.confirmText || 'Confirm'}
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </ConfirmDialogContext.Provider>
    );
};
