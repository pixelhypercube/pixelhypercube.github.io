import { useEffect, useRef } from "react"

interface AdditionalCanvasProps {
    canvasFunction: Function;
    canvasFunctionArgs: [];
}

export default function AdditionalCanvas({canvasFunction,canvasFunctionArgs} : AdditionalCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const handleResize = () => {
        if (canvasRef.current) {
            canvasRef.current.width = window.innerWidth;
            canvasRef.current.height = window.innerHeight;
        }
    }

    useEffect(()=>{
        if (canvasRef.current) {
            canvasFunction(canvasRef.current,...canvasFunctionArgs);

            window.addEventListener("resize",handleResize);
        }

        return ()=>window.removeEventListener("resize",handleResize);
    },[]);
    
    return (
        <canvas 
        className="fixed inset-0 z-0 w-full h-full pointer-events-none" ref={canvasRef}>
            
        </canvas>
    )
}