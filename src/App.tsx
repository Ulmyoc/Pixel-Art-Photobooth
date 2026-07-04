import { useState, useRef, useEffect } from 'react';
import takePhotoButton from './assets/Take-Photo-Button.png'
import leaveButton from './assets/Leave-Button.png'
import modeButton from './assets/Mode-Button.png'
import downloadButton from'./assets/Download-Button.png'
import photoStrip from './assets/Photo-Strip.png'
import './global.css'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function App() {
  const [isOpening, setIsOpening] = useState(false);
  const [isInside, setIsInside] = useState(false);
  const [photoGallery, setPhotoGallery] = useState<(string | null)[]>([null, null, null, null]);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [countDown, setCountDown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const leaveBooth = () => {
    setIsOpening(false);
    setIsInside(false);
    setPhotoGallery([null, null, null, null]);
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
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const takePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if(!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if(ctx) {
      ctx.scale(-1, 1);
      ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);

      const photoData = canvas.toDataURL('image/png');
      
      setPhotoGallery(prev => {
        const nextGallery = [...prev];
        const firstEmptyIndex = nextGallery.indexOf(null);

        if (firstEmptyIndex !== -1) {
          nextGallery[firstEmptyIndex] = photoData;
        }
        return nextGallery;
      });
    }
  };

  const startCaptureSequence = async () => {
    if (isCapturing) return;
    setIsCapturing(true);

    setCountDown(3);
    await sleep(1000);
    
    setCountDown(2);
    await sleep(1000);
    
    setCountDown(1);
    await sleep(1000);
    
    setCountDown(null);
    takePhoto();
    await sleep(800); 

    setIsCapturing(false);
  };

  const downloadPhotoStrip = async () => {
    if(!photoGallery[3]) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stripWidth = 600;
    const stripHeight = 1800;
    canvas.width = stripWidth;
    canvas.height = stripHeight;

    const frameImg = new Image();
    frameImg.src = photoStrip;
    await new Promise((resolve) => { frameImg.onload = resolve; });

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(frameImg, 0, 0, stripWidth, stripHeight);

    const photoWidth = stripWidth * 0.834;
    const photoHeight = stripHeight * 0.236;
    const startX = stripWidth * 0.083;
    const startY = stripHeight * 0.009;
    const gap = stripHeight * 0.013;

    for (let i = 0; i < 4; i++) {
      if(photoGallery[i]) {
        const img = new Image();
        img.src = photoGallery[i] as string;
        await new Promise((resolve) => { img.onload = resolve; });

        const yPos = startY + (i * (photoHeight + gap));

        ctx.save();

        ctx.beginPath();
        ctx.rect(startX, yPos, photoWidth, photoHeight);
        
        ctx.clip(); 

        const scale = Math.max(photoWidth / img.width, photoHeight / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;

        const drawX = startX + (photoWidth - drawW) / 2;
        const drawY = yPos + (photoHeight - drawH) / 2;

        ctx.drawImage(img, drawX, drawY, drawW, drawH);

        ctx.restore();
      }
    }
    const finalImage = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = finalImage;
    link.download = `kays-photobooth-${Date.now()}.png`;
    
    link.click();
  };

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
        <div className="camera-screen-wrapper">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="camera-feed"
          />
          <div className="interior-overlay"></div>
          {countDown !== null && (
            <div className="countdown-overlay">
              {countDown}
            </div>
          )}
        </div>
        <canvas ref={canvasRef} style={{ display: 'none' }}/>

        <div className="controls-container">
          <img src={takePhotoButton} 
            alt="Take Photo" className="buttons" 
            onClick={(startCaptureSequence)} 
            style={{ opacity: (isCapturing || photoGallery[3]) ? 0.5 : 1, cursor: (isCapturing || photoGallery[3]) ? 'default' : 'pointer', pointerEvents: (isCapturing || photoGallery[3]) ? 'none' : 'all'}}
          />
          <img src={modeButton} alt="Mode" className="buttons"/>
          <img src={leaveButton} alt="Leave" className="buttons" onClick={leaveBooth} />
        </div>

        <div className="photo-strip-preview" onClick={() => setIsPreviewing(true)}>
          <img src={photoStrip} className="strip-background"/>
          <div className="photo-slots-container">
            {photoGallery.map((photo, index) => (
              <div key={index} className="photo-slot">
                {photo && <img src={photo} alt={`Snap ${index + 1}`} />}
              </div>
            ))}
          </div>
        </div>
        {isPreviewing && (
          <div className="modal-overlay" onClick={() => setIsPreviewing(false)}>
            
            <div className="enlarged-strip" onClick={(e) => e.stopPropagation()}>
              <img src={photoStrip} className="strip-background" alt="Film Strip Frame" />
              <div className="photo-slots-container">
                {photoGallery.map((photo, index) => (
                  <div key={index} className="photo-slot">
                    {photo && <img src={photo} alt={`Snap ${index + 1}`} />}
                  </div>
                ))}
              </div>
            </div>
            
            <img
              src={downloadButton}
              className={photoGallery[3] ? 'download-btn-on' : 'download-btn-off'}
              onClick={(e) => {
                e.stopPropagation();
                downloadPhotoStrip();
              }}
              />
          </div>
        )}
      </div>
    );
  }

  //For outside the photobooth
  return (
    <div className="landing-page-container">
      <header>Kay's Birthday PhotoBooth!</header>
      <div className={`photo-booth ${isOpening ? `opening-curtain` : `idle-mode`}`}
        onClick={handleCoinInsert}
        onAnimationEnd={handleAnimationFinish}
        ></div>
    </div>
  );
}

export default App
