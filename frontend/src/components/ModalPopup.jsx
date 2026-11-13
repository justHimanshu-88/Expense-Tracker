import { useEffect } from "react";
import { useNavigate } from "react-router";
import "./ModalPopup.css";


export function ModalPopup({
    isOpen,
    type,
    title,
    message,
    onClose,
    autoCloseDuration = 4000,
    navigateTo
}) {

    const navigate = useNavigate();

    useEffect(() => {
        if (!isOpen) return;

        const timer = setTimeout(() => {
            if (onClose) onClose();
            if (navigateTo && type === "success") navigate(navigateTo);
        }, [autoCloseDuration]);

        return () => clearTimeout(timer);

    }, [isOpen, type, onClose, autoCloseDuration, navigate, navigateTo]);

    if (!isOpen) return null;

    return (
        <div
            className="status-modal-backdrop"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div
                className={`status-modal-square ${type}`}
                onClick={(e) => e.stopPropagation()} // Prevent accidental close on card click
            >
                {/* Animated Icon Indicator */}
                <div className={`status-modal-icon-badge ${type}`}>
                    {type === 'success' && (
                        <svg
                            className="status-icon-svg animated-check"
                            viewBox="0 0 52 52"
                            fill="none"
                        >
                            <circle
                                className="status-icon-circle-bg"
                                cx="26"
                                cy="26"
                                r="24"
                            />
                            <path
                                className="status-icon-check-path"
                                d="M14 27l8 8 16-17"
                                fill="none"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    )}

                    {type === 'conflict' && (
                        <svg
                            className="status-icon-svg animated-warning"
                            viewBox="0 0 52 52"
                            fill="none"
                        >
                            <circle
                                className="status-icon-circle-bg"
                                cx="26"
                                cy="26"
                                r="24"
                            />
                            <line
                                className="status-icon-warn-line"
                                x1="26"
                                y1="15"
                                x2="26"
                                y2="30"
                                strokeWidth="4"
                                strokeLinecap="round"
                            />
                            <circle
                                className="status-icon-warn-dot"
                                cx="26"
                                cy="37"
                                r="2.5"
                                fill="currentColor"
                            />
                        </svg>
                    )}

                    {type === 'error' && (
                        <svg
                            className="status-icon-svg animated-cross"
                            viewBox="0 0 52 52"
                            fill="none"
                        >
                            <circle
                                className="status-icon-circle-bg"
                                cx="26"
                                cy="26"
                                r="24"
                            />
                            <path
                                className="status-icon-cross-path"
                                d="M17 17l18 18M35 17L17 35"
                                fill="none"
                                strokeWidth="4"
                                strokeLinecap="round"
                            />
                        </svg>
                    )}
                </div>

                {/* Modal Text Content */}
                <div className="status-modal-body">
                    <h3 className="status-modal-title">{title}</h3>
                    {message && <p className="status-modal-desc">{message}</p>}
                </div>

                {/* Subtle Timer Progress Line */}
                <div className="status-modal-progress-track">
                    <div
                        className={`status-modal-progress-bar ${type}`}
                        style={{ animationDuration: `${autoCloseDuration}ms` }}
                    />
                </div>
            </div>
        </div>
    );
}