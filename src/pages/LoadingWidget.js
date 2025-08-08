
import './LoadingWidget.css';
export default function LoadingWidget({isLoading}) {
    return (
        <>
            {isLoading ? 
            
            <div className="center">
                <div className='box'>
                    <div className='loading' >Loading Events</div>
                    <div className='loader' />
                </div>
            </div> 
            
            : ''
            }
            
        </>
        
    );
}