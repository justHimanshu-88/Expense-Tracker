import "./Loader.css";


export function Loader({
    fullScreen = true,
    size = 'md',
    message = 'Loading...',
}) {

    return (
        <>
            <div
                className={fullScreen ? 'loader-overlay' : 'loader-inline'}
                role="status"
                aria-live="polite"
                aria-busy="true"
            >
                <div className="loader-content">
                    <div className={`loader-spinner loader-${size}`} aria-hidden="true" />
                    {message && <p className="loader-text">{message}</p>}
                </div>
            </div>
        </>
    );
};