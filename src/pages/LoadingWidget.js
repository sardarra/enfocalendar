import './LoadingWidget.css';
export default function LoadingWidget() {
    return (
        <div className="center">
            <div className="loading-widget">
                <div className="rectangle-19"></div>
                <div className="loading-text">Loading</div>
                <img className="loader" src="loader0.svg" />
            </div>  
        </div>
        
    );
}