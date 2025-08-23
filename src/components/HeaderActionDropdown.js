import './HeaderActionDropdown.css';
export default function HeaderActionDropdown({ title, handleLogout, toggleSidePanel, handleImportAndSave }) {
    
    const handleImport = () => {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.ics';
        fileInput.onchange = async (event) => {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = async (e) => {
                    const content = e.target.result;
                    await handleImportAndSave(content);
                };
                reader.readAsText(file);
            }
        };
        fileInput.click();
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