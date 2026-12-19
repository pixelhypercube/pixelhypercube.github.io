import { useEffect, useRef, useState } from "react"
import { AdditionalCanvasTheme } from "../globals";
import { number } from "@elevenlabs/elevenlabs-js/core/schemas";

interface AdditionalCanvasProps {
    // canvasFunction: Function;
    // canvasFunctionArgs: [];
    canvasObj: AdditionalCanvasTheme | null;
    currentTheme: string;
}

export default function AdditionalCanvas({canvasObj, currentTheme} : AdditionalCanvasProps) {
    if (canvasObj === null) return;

    // MOUSE EVENTS
    const mouseCoords = useRef<[number, number]>([0,0]);
    const mouseSpeed = useRef<[number, number]>([0,0]);
    const lastMouseMoveTime = useRef<number>(0);
    const isHovering = useRef<boolean>(false);

    // const setMouseCoords = (newMouseCoords: [number, number]) => {
    //     if (!mouseCoords.current) return;
    //     mouseCoords.current = newMouseCoords;
    // } 

    // const setIsHovering = (newIsHovering: boolean) => {
    //     if (isHovering.current === undefined) return;
    //     isHovering.current = newIsHovering;
    // } 
    
    
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const currentThemeRef = useRef(currentTheme);

    const handleResize = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = window.devicePixelRatio || 1;

        // actual canvas resolution
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;

        // display dimensions
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;
        const ctx = canvas.getContext("2d");
        ctx?.setTransform(dpr,0,0,dpr,0,0);
    }

    useEffect(() => {
        currentThemeRef.current = currentTheme;

        canvasObj.changeTheme(currentTheme);
    }, [currentTheme, canvasObj]);

    useEffect(()=>{
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvasObj.setup(canvas);

        // init resize fn first
        handleResize();
        window.addEventListener("resize",handleResize);

        let interval: ReturnType<typeof setInterval>;
        let themeSpecificInterval: ReturnType<typeof setInterval>;

        const startIntervals = () => {
            // prevent duplicate intervals
            if (interval || themeSpecificInterval) return;

            interval = setInterval(() => {
                // revert to 0
                if (performance.now()-lastMouseMoveTime.current>50) {
                    mouseSpeed.current = [0,0];
                }
                canvasObj.render(canvas, mouseCoords.current, mouseSpeed.current, isHovering.current, currentThemeRef.current);
            }, 50);

            themeSpecificInterval = setInterval(() => {
                Object.values(canvasObj.themeSpecificIntervalFunctions).forEach((cb) => {
                    cb(canvas, ctx);
                });
            }, canvasObj.settings.intervalDelay);
        };

        const stopIntervals = () => {
            clearInterval(interval);
            clearInterval(themeSpecificInterval);

            interval = undefined as any;
            themeSpecificInterval = undefined as any;
        };

        const handleVisibilityChange = () => {
            if (document.hidden) {
                stopIntervals();
                isHovering.current = false;
            } else {
                startIntervals();
            }
        };

        startIntervals();

        document.addEventListener("visibilitychange", handleVisibilityChange);

        return ()=>{
            window.removeEventListener("resize",handleResize);
            stopIntervals();
        }
    },[]);

    // WINDOW EVENTS
    useEffect(() => {
        const handlePointerMove = (e: PointerEvent) => {
            const now = performance.now();
            const elapsed = now-lastMouseMoveTime.current;

            if (elapsed>0 && lastMouseMoveTime.current !== 0) {
                mouseSpeed.current = [
                    (e.clientX - mouseCoords.current[0]) / elapsed,
                    (e.clientY - mouseCoords.current[1]) / elapsed
                ];
            }

            mouseCoords.current = [e.clientX, e.clientY];
            lastMouseMoveTime.current = now;

            isHovering.current = true;
        };

        const handlePointerLeave = () => {
            isHovering.current = false;
            mouseSpeed.current = [0,0];
            lastMouseMoveTime.current = 0;
        };

        window.addEventListener("pointermove", handlePointerMove);
        document.addEventListener("pointerleave", handlePointerLeave);

        return () => {
            window.removeEventListener("pointermove", handlePointerMove);
            document.removeEventListener("pointerleave", handlePointerLeave);
        };
    }, []);

    return (
        <canvas 
        // onMouseEnter={()=>setIsHovering(true)}
        // onMouseLeave={()=>setIsHovering(false)}
        // onMouseMove={(e)=>{
        //     e.preventDefault();
        //     setMouseCoords([e.clientX,e.clientY]);
        // }}
        className="fixed inset-0 z-0 w-full h-full pointer-events-auto" ref={canvasRef}>
            
        </canvas>
    )
}