// script.js
import { createRoot } from 'react-dom';

const Hero = () => {
  const handleClick = () => {
    // Hier kommt deine Logik für den Button-Klick hin
  };

  return (
    <div className="o-page__hero">
      <h1 className="u-hero__title">Willkommen auf unserer Website</h1>
      <button 
        className="u-btn u-btn--primary" 
        aria-label="Kontaktiere uns" 
        onClick={handleClick}
      >
        Kontaktiere uns
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')).render(<Hero />);