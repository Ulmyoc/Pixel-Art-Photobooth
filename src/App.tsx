import { useState, useRef, useEffect } from 'react';
import arrow from './assets/Arrows.png'
import './global.css'
import takePhotoButton from './assets/Take-Photo-Button.png'
import leaveButton from './assets/Leave-Button.png'
import modeButton from './assets/Mode-Button.png'
import downloadButton from './assets/Download-Button.png'
import tayNKay from './assets/tay-n-kay.png'
import card from './assets/card.png'
import cardPhoto from './assets/card-photostrip.png'
import cake from './assets/cake.png';
import photoStrip1 from './assets/Photo-Strip1.png';
import photoStrip2 from './assets/Photo-Strip2.png';
import photoStrip3 from './assets/Photo-Strip3.png';
import photoStrip4 from './assets/Photo-Strip4.png';
import photoStrip5 from './assets/Photo-Strip5.png';
import photoStrip6 from './assets/Photo-Strip6.png';
import photoStrip7 from './assets/Photo-Strip7.png';
import photoStrip8 from './assets/Photo-Strip8.png';
import photoStrip9 from './assets/Photo-Strip9.png';
import photoStrip10 from './assets/Photo-Strip10.png';
const allStrips = [
  photoStrip1, photoStrip2, photoStrip3, photoStrip4, 
  photoStrip5, photoStrip6, photoStrip7, photoStrip8,
  photoStrip9, photoStrip10
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function App() {
  const [isOpening, setIsOpening] = useState(false);
  const [isInside, setIsInside] = useState(false);
  const [photoGallery, setPhotoGallery] = useState<(string | null)[]>([null, null, null, null]);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [countDown, setCountDown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [stripIndex, setStripIndex] = useState(0);
  const [isPixelMode, setIsPixelMode] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawColor, setDrawColor] = useState('#ffffff');
  const [inEnvelope, setInEnvelope] = useState(false);
  const [isEnvelopeOpened, setIsEnvelopeOpened] = useState(false);

  const leaveBooth = () => {
    setIsOpening(false);
    setIsInside(false);
    setPhotoGallery([null, null, null, null]);
    setStripIndex(0);
    setIsPixelMode(false);
    setIsEnvelopeOpened(false);
  };

  const handleCoinInsert = () => {
    setIsOpening(true);
  };

  const handleAnimationFinish = () => {
    if (isOpening) {
      setIsInside(true);
    }
  };

  const handleEnvelopeClick = () => {
    setIsEnvelopeOpened(true);

    setTimeout(() => {
      setInEnvelope(true);
    }, 300); 
  };

  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);

  const drawPixel = (e: React.MouseEvent<HTMLCanvasElement>, overrideDrawingState = false) => {
    if (!isDrawing && !overrideDrawingState) return;

    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const gridX = Math.floor(x);
    const gridY = Math.floor(y);

    if (gridX < 0 || gridX >= 16 || gridY < 0 || gridY >= 16) {
      return; 
    }

    ctx.fillStyle = drawColor;
    ctx.fillRect(gridX, gridY, 1, 1);
  };

  useEffect(() => {
    if (isPixelMode && drawingCanvasRef.current) {
      const cvs = drawingCanvasRef.current;
      const ctx = cvs.getContext('2d');
      
      cvs.width = 16;
      cvs.height = 16;

      if (ctx) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, cvs.width, cvs.height);
      }
    }
  }, [isPixelMode]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const takePhoto = () => {
    if (isPixelMode && drawingCanvasRef.current) {
      const rawCanvas = drawingCanvasRef.current;

      const tempCanvas = document.createElement('canvas');
      const tempCtx = tempCanvas.getContext('2d');
      if (!tempCtx) return;

      tempCanvas.width = 500;
      tempCanvas.height = 425;

      tempCtx.imageSmoothingEnabled = false;

      tempCtx.drawImage(rawCanvas, 0, 0, tempCanvas.width, tempCanvas.height);

      const photoData = tempCanvas.toDataURL('image/png');
      
      setPhotoGallery(prev => {
        const nextGallery = [...prev];
        const firstEmptyIndex = nextGallery.indexOf(null);
        if (firstEmptyIndex !== -1) nextGallery[firstEmptyIndex] = photoData;
        return nextGallery;
      });
      return; 
    }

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
    const stripHeight = 2050;
    canvas.width = stripWidth;
    canvas.height = stripHeight;

    const frameImg = new Image();
    frameImg.src = allStrips[stripIndex];
    await new Promise((resolve) => { frameImg.onload = resolve; });

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(frameImg, 0, 0, stripWidth, stripHeight);

    const photoWidth = 500;
    const photoHeight = 425;
    const startX = 50;
    const startY = 16;
    const gap = 24;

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

    const cakeImg = new Image();
    cakeImg.src = cake;
    await new Promise((resolve) => { cakeImg.onload = resolve; });

    const footerY = 1788; 
    const footerHeight = 2050 - 1788;

    const cakeSize = 90;
    const textGap = 25;
    
    ctx.font = '80px "Pixelify Sans", sans-serif'; 
    const textStr = "Kay's 21";
    const textWidth = ctx.measureText(textStr).width;

    const totalContentWidth = cakeSize + textGap + textWidth;
    const contentX = (stripWidth - totalContentWidth) / 2; 
    const contentY = footerY + (footerHeight - cakeSize) / 2;

    ctx.drawImage(cakeImg, contentX, contentY, cakeSize, cakeSize);

    ctx.fillStyle = 'black';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    
    ctx.fillText(textStr, contentX + cakeSize + gap, contentY + (cakeSize / 2) + 5);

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
          style={{ display: isPixelMode ? 'none' : 'block' }}
        />
          <canvas
            ref={drawingCanvasRef}
            className="drawing-board"
            style={{ display: isPixelMode ? 'block' : 'none' }}

            onMouseDown={(e) => {
              setIsDrawing(true);
              drawPixel(e, true);
            }}
            onMouseUp={() => setIsDrawing(false)}
            onMouseLeave={() => setIsDrawing(false)}
            onMouseMove={(e) => drawPixel(e)}
          /> 
          <div className="interior-overlay"></div>
          {countDown !== null && (
            <div className="countdown-overlay">
              {countDown}
            </div>
          )}
        </div>
        <canvas ref={canvasRef} style={{ display: 'none' }}/>

        {isPixelMode && (
            <input 
              type="color" 
              value={drawColor} 
              onChange={(e) => setDrawColor(e.target.value)} 
              className="color-wheel-btn"
              title="Choose Brush Color"
            />
          )}
          
        <div className="controls-container">
          <img src={takePhotoButton} 
            alt="Take Photo" className="buttons" 
            onClick={(startCaptureSequence)} 
            style={{ opacity: (isCapturing || photoGallery[3]) ? 0.5 : 1, cursor: (isCapturing || photoGallery[3]) ? 'default' : 'pointer', pointerEvents: (isCapturing || photoGallery[3]) ? 'none' : 'all' }}
          />
          <img src={modeButton} alt="Mode" className="buttons" onClick={() => setIsPixelMode(!isPixelMode)}/>
          <img src={leaveButton} alt="Leave" className="buttons" onClick={leaveBooth} />
        </div>

        <div className="photo-strip-preview" onClick={() => setIsPreviewing(true)}>
          <img src={allStrips[stripIndex]} className="strip-background"/>
          <div className="photo-slots-container">
            {photoGallery.map((photo, index) => (
              <div key={index} className="photo-slot">
                {photo && <img src={photo} alt={`Snap ${index + 1}`} />}
              </div>
            ))}
          </div>
          <div className="strip-footer">
            <img src={cake} className="footer-cake" alt="Cake" />
            <span>Kay's 21</span>
          </div>
        </div>
        {isPreviewing && (
          <div className="modal-overlay" onClick={() => setIsPreviewing(false)}>
            <img
              src={arrow}
              className="left-arrow-btn"
              onClick={(e) => {
                e.stopPropagation();
                setStripIndex((prev) => (prev - 1 + allStrips.length) % allStrips.length);
              }}
              />
            
            <div className="enlarged-strip" onClick={(e) => e.stopPropagation()}>
              <img src={allStrips[stripIndex]} className="strip-background" alt="Film Strip Frame" />
              <div className="photo-slots-container">
                {photoGallery.map((photo, index) => (
                  <div key={index} className="photo-slot">
                    {photo && <img src={photo} alt={`Snap ${index + 1}`} />}
                  </div>
                ))}
              </div>

              <div className="strip-footer">
                <img src={cake} className="footer-cake" alt="Cake" />
                <span>Kay's 21</span>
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

              <img
              src={arrow}
              className="right-arrow-btn"
              onClick={(e) => {
                e.stopPropagation();
                setStripIndex((prev) => (prev + 1) % allStrips.length);
              }}
              />
          </div>
        )}
      </div>
    );
  }

  //For outside the photobooth
  return (
    !inEnvelope ? (
      <div className="landing-page-container">
        <header>Kay's Birthday PhotoBooth!</header>
        <div className={`photo-booth ${isOpening ? `opening-curtain` : `idle-mode`}`}
          onClick={handleCoinInsert}
          onAnimationEnd={handleAnimationFinish}
        ></div>
        <div className={`envelope ${isEnvelopeOpened ? 'envelope-open' : 'envelope-closed'}`} onClick={handleEnvelopeClick}/>
      </div>
    ) : (
      <div className="modal-overlay" onClick={() => setInEnvelope(false)}>
        <div className="card-container" onClick={(e) => e.stopPropagation()}>
          <img src={card} className="card" onClick={(e) => e.stopPropagation()}/>
          <img src={tayNKay} className="tay-n-kay" onClick={(e) => e.stopPropagation()}></img>
          <p className="card-text" onClick={(e) => e.stopPropagation()}>Happy Birthday Kaitlyn! I hope you like my app! I worked on this for a long time
            and I wanted to make a specialized photobooth for you since I know how much you like photobooth pictures. You are finally 21 and we can go try all the cool
            drinks together at theme parks! I'm so happy I've got to spend so much time with you and watch as you and our relationship grows. You are such an amazing person
            and I'm so happy you tried my 4loko. You are one of the hardest working people I know and it amazes me how much dedication you can apply to anything. You always work
            hard for all the things you get in life and you deserve it all. You're talented, smart, beautiful, compassionate, and most breathtaking person ever. I'm happy I am the
            only person who gets to call you mine. I love you so much and hope you have a great birthday in Italy and we can make it up when you are also back home! Mwahhhhhhhhhhhhhhhhhh !!!!
          </p>
          <p className="card-text" style={{ top: '92%', left: '52%' }} onClick={(e) => e.stopPropagation()}>-Taylor</p>
        </div>
        <img src={cardPhoto} className="card-photo" onClick={(e) => e.stopPropagation()}/>
      </div>
    )
  );
}

export default App
