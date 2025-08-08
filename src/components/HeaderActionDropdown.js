import './HeaderActionDropdown.css';
export default function HeaderActionDropdown({ title, handleLogout, toggleSidePanel }) {
    
    const handleImport = () => {
        // Logic to handle import from ICAL
        alert('Import from ICAL not available yet');
    };
    const renderOptions = () => {
        if (title === 'View') {
            return (
                <>
                    <button onClick={toggleSidePanel} className='header-action-dropdown-option last-option'>Toggle Side Panel</button>

                </>
            );
        }
        else if (title === 'Account') {
            return (
                <>
                    <button onClick={handleLogout} className='header-action-dropdown-option last-option'>Logout</button>
                </>
            );
        }
        else if (title === 'Import') {
            return (
                <>
                    <button onClick={handleImport} className='header-action-dropdown-option last-option'>Import from ICAL</button>

                </>
            );
        }
    };

    return (
        <div className="header-action-dropdown">
            <button className="header-action-dropdown-button">
                {title}
            </button>
            <div className="header-action-dropdown-content">
                {renderOptions()}
            </div>
        </div>
    );
}