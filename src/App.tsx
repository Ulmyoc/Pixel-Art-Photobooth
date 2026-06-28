import { useState } from 'react'
import './global.css'

function App() {
  const [isOpening, setIsOpening] = useState(false);

  const setFalse = () => {
    setIsOpening(false);
  }

  const handleCoinInsert = () => {
    setIsOpening(true);
  };

  return (
    <>
      <div className="landing-page-container">
        <header onClick={setFalse}>Kay's Birthday PhotoBooth!</header>
        <div className={`photo-booth ${isOpening ? `opening-curtain` : `idle-mode`}`}
          onClick={handleCoinInsert}
          ></div>
      </div>
    </>
  )
}

export default App
