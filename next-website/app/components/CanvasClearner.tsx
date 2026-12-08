import { useFrame } from "@react-three/fiber";

export default function CanvasClearer() {
    useFrame(({gl})=>{
        gl.setScissorTest(false);
        gl.clear();
    },0.5);

    return null;
}