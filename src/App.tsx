import { useState, useRef, useEffect } from 'react';
import './global.css'

function App() {
  const [isOpening, setIsOpening] = useState(false);
  const [isInside, setIsInside] = useState(false);

  const setFalse = () => {
    setIsOpening(false);
  };


  const handleCoinInsert = () => {
    setIsOpening(true);
  };

  const handleAnimationFinish = () => {
    if (isOpening) {
      setIsInside(true);
    }
  };

  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if(isInside) {
      const setupCamera = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia( {video: true} )
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch(err) {
          console.error(`User declinced access to camera or camera can't be found!`, err);
        }
      };
      setupCamera();
    }
  }, [isInside]);

  //For inside the photobooth
  if(isInside) {
    return (
      <div className="inside-booth-container">
        <div className="back-button" onClick={() => {
          setIsInside(false);
          setIsOpening(false);
        }}></div>
        <div className="camera-screen-wrapper">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="camera-feed"
          />
          <div className="interior-overlay"></div>
        </div>
      </div>
    );
  }

  //For outside the photobooth
  return (
    <div className="landing-page-container">
      <header onClick={setFalse}>Kay's Birthday PhotoBooth!</header>
      <div className={`photo-booth ${isOpening ? `opening-curtain` : `idle-mode`}`}
        onClick={handleCoinInsert}
        onAnimationEnd={handleAnimationFinish}
        ></div>
    </div>
  );
}

export default App
