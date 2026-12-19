"use client"

import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/app/components/LanguageContext";
import Navbar from "@/app/components/Navbar";
import { additionalCanvasCurrTheme, content, getCurrWindowSizeIndex } from "@/app/globals";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { AArrowDown, AArrowUp, ArrowLeft, Calendar, ChevronsLeftRight, ChevronsRightLeft, Download, LucideIcon, Text, Timer, WindArrowDown } from "lucide-react";
import { helperFns } from "../helpers";
import { useParams } from "next/navigation";
import AdditionalCanvas from "@/app/components/AdditionalCanvas";
import FooterComponent from "@/app/components/FooterComponent";

const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
};
interface BlogButtonProps<T extends unknown[] = []> {
    // title?:string
    icons?:React.ReactNode | React.ReactNode[]; // if array, map icon to array
    title?: string | string[]; // if array, map title (string) to array
    currValue?:number; 
    callback:(...args: T) => void;
    callbackArgs:T;
    isDisabled:boolean;
    isHidden:boolean;
    currentTheme?:string;
    transitionClasses?:string;
}
function BlogButton<T extends unknown[]>({
    icons,
    title,
    currValue = 0,
    callback,
    callbackArgs,
    isDisabled,
    isHidden,
    currentTheme,
    transitionClasses
}: BlogButtonProps<T>) {

    const [mouseX, setMouseX] = useState(0);
    const [mouseY, setMouseY] = useState(0);
    const [isHovering, setIsHovering] = useState(false);

    // DETECT WHETHER DEVICE IS TOUCHSCREEN OR NOT
    const [isTouchDevice, setIsTouchDevice] = useState(false);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(pointer: coarse)');
        setIsTouchDevice(mediaQuery.matches);

        const handler = (e: MediaQueryListEvent) => setIsTouchDevice(e.matches);
        mediaQuery.addEventListener('change', handler);
        return () => mediaQuery.removeEventListener('change', handler);
    }, []);
    
    return (
        !isHidden && 
        <button disabled={isDisabled} 
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onMouseMove={(e)=>{
            const rect = e?.currentTarget?.getBoundingClientRect();
            setMouseX(e.clientX-rect.x);
            setMouseY(e.clientY-rect.y);
        }}
        
        className={`${currentTheme==="D" ? `${isHovering ? "bg-stone-600" : "bg-stone-700"} text-stone-300` : `${isHovering ? "bg-stone-400" : "bg-stone-300"} text-stone-700`} w-10 h-10 flex items-center justify-center rounded-full ${transitionClasses} relative 
            ${isDisabled ? "opacity-50" : ""}`} onClick={() => callback(...callbackArgs)}>
            
            {/* WINDOW COMPONENT UPON HOVERING */}

            {title && !isTouchDevice && <div className={`absolute pointer-events-none
            border border-stone-300
            bg-black/80
            rounded-2xl
            p-2
            text-xs
            z-96
            shadow-black
            shadow-md
            transition-opacity duration-200
            `}
            style={{
                left:`${mouseX}px`,
                top:`${mouseY}px`,
                opacity: isHovering ? 1 : 0,
                transform: "translate(10px, 10px)",
            }}
            >
                {Array.isArray(title) ? title[currValue] : title}
            </div>}
            
            {Array.isArray(icons) ? icons[currValue] : icons}
        </button>
    );
}

export default function BlogPiece() {
    const params = useParams();
    const id = params.id;

    // STATES
    const { selectedLanguage, setSelectedLanguage } = useLanguage();
    const [currentTheme, setCurrentTheme] = useState("D");
    const [layoutWidth, setLayoutWidth] = useState("N");

    const [fontSize, setFontSize] = useState(1); // 0 - small, 1 - medium,  2 - large
    const fontSizeScale = [0.875, 1, 1.125][fontSize];

    const [isNarrow, setIsNarrow] = useState(true);
    const [windowSize, setWindowSize] =  useState<number | null>(null);

    // REFS
    const containerRef = useRef<HTMLDivElement>(null);
    const navbarRef = useRef<HTMLDivElement>(null);

    // const footerContent = content[selectedLanguage]["footer"];

    const transitionClasses = `transition-all ease-in-out duration-500`;

    // AUTO SET THEME BASED ON BROWSER PREFERENCES
    useEffect(() => {
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        setCurrentTheme(mediaQuery.matches ? "D" : "L");

        const handleChange = (e: MediaQueryListEvent) => {
            setCurrentTheme(e.matches ? "D" : "L");
        };

        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
    }, []);

    // CHANGE THE DATA BASED ON CURR SCREEN WIDTH

    useEffect(()=>{
        // setWindowSize(window.innerWidth); // set initial size

        const handleResize = () => {
            setWindowSize(window.innerWidth);
        }

        handleResize();

        window.addEventListener("resize",handleResize);
        
        return () => window.removeEventListener("resize", handleResize);
    },[]);

    const isSmallScreen = windowSize !== null && getCurrWindowSizeIndex(windowSize) < 3;
        
    // APPLY DATA-THEME AND DARK CLASS TO DOCUMENT ROOT
    useEffect(() => {
        if (currentTheme === "D") {
            document.documentElement.classList.add("dark");
            document.documentElement.setAttribute("data-theme", "D");
        } else {
            document.documentElement.classList.remove("dark");
            document.documentElement.setAttribute("data-theme", "L");
        }
    }, [currentTheme]);

    if (!id) return (<div>
        <h1>Sorry! We are unable to load the blog!</h1>
    </div>);

    const blogObj = content[selectedLanguage]["blogs"];
    const blogsList = blogObj["blogsList"];
    const blogInfo = blogsList[parseInt(id[0])];

    const {title, date, blogTextHTML, imgThumbnailURL, showThumbnailInBlog} = blogInfo;

    // READING TIME
    const readingTime = helperFns.calcReadingTime(blogTextHTML);

    if (!blogInfo) return (<div>
        <h1>Sorry! We are unable to load the blog!</h1>
    </div>);

    // FOOTER
    const {footer} = content[selectedLanguage];
    var footerContent = footer["content"];

    return (
        <div 
            ref={containerRef} 
            className={`relative w-full min-h-screen touch-pan-y ${currentTheme === "D" ? "bg-stone-900 text-white" : "bg-stone-200 text-stone-900"} ${transitionClasses}`}
            style={{ touchAction: "pan-y" }}
        >
            <Navbar
                callbacks={{
                    setScrollPosHome: () => {},
                    setScrollPosAboutMe: () => {},
                    setScrollPosSkills: () => {},
                    setScrollPosProjects: () => {},
                    setScrollPosExperience: () => {},
                    setScrollPosEducation: () => {},
                    onThemeToggle: (newTheme: string) => setCurrentTheme(newTheme),
                    onLayoutWidthToggle: (newLayoutWidth: string) => setLayoutWidth(newLayoutWidth),
                    onLanguageChange: (newLanguage: string) => setSelectedLanguage(newLanguage)
                }}
                selectedLanguage={selectedLanguage}
                currentTheme={currentTheme}
                transitionClasses={transitionClasses}
                currentPos="blog"
                ref={navbarRef}
            />
            <div className="relative z-10">
                <header className="relative flex items-end px-8 min-h-100">
                    {/* image overlay */}
                    <div 
                    className="absolute inset-0 -z-20  bg-cover bg-center"
                    style={{backgroundImage:`${showThumbnailInBlog ? `url(${imgThumbnailURL})` : `none`}`}}
                    ></div>
                    {/* gradient overlay */}
                    <div 
                    className={
                        `absolute inset-0 -z-10
                    bg-linear-to-t
                    ${
                        currentTheme==="D" ? `from-stone-900 via-stone-900/70 to-stone-900/10`
                        : `from-stone-200 via-stone-200/70 to-stone-200/10`
                    } ${transitionClasses}
                    `
                    }
                    ></div>

                    {/* TEXT INFO */}
                    <div>
                        <div className="flex gap-4 items-center">
                            <div className="flex gap-2 items-center">
                                <Calendar/>
                                <p>{date.toLocaleDateString("en-US", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric"
                            }).toUpperCase()}</p>
                            </div>
                            <div className="flex gap-2 items-center">
                                <Timer/>
                                <p>{readingTime[0]} - {readingTime[1]} mins read</p>
                            </div>
                        </div>
                        <h1 className={`m-0 ${currentTheme==="D" ? "white" : "text-stone-900"} text-[40px]`}>{title}</h1>
                    </div>
                </header>
                <main
                style={{
                    marginLeft:!isNarrow || isSmallScreen ? "10vw" : "20vw",
                    marginRight:!isNarrow || isSmallScreen ? "10vw" : "20vw",
                }}
                className={`${transitionClasses} mb-12`}>
                    {/* HEADER */}
                    <div className="flex flex-row justify-between items-center mt-4">
                        <a className="text-base flex gap-2 items-center opacity-70 hover:opacity-100 transition-opacity" href="/blogs"><ArrowLeft size={20}/> Back to Blogs</a>
                        <div className="flex gap-2 items-center">
                            <BlogButton
                                icons={[<ChevronsRightLeft size={24}/>, <ChevronsLeftRight size={24}/>]}
                                title={["Narrow","Widen"]}
                                currValue={isNarrow===false ? 0 : 1}
                                callback={setIsNarrow}
                                callbackArgs={[!isNarrow]}
                                isDisabled={false}
                                isHidden={isSmallScreen}
                                transitionClasses={transitionClasses}
                                currentTheme={currentTheme}
                            />
                            {/* for font */}
                            {/* <BlogButton
                                icons={<Text size={24}/>}
                                currValue={fontSize}
                                callback={setFontSize}
                                callbackArgs={[fontSize-1]}
                                isDisabled={fontSize<=0}
                                isHidden={false}
                                transitionClasses={transitionClasses}
                                currentTheme={currentTheme}
                            /> */}
                            <BlogButton
                                icons={<AArrowDown size={24}/>}
                                title={"Enlargen Text"}
                                currValue={fontSize}
                                callback={setFontSize}
                                callbackArgs={[fontSize-1]}
                                isDisabled={fontSize<=0}
                                isHidden={false}
                                transitionClasses={transitionClasses}
                                currentTheme={currentTheme}
                            />
                            <BlogButton
                                icons={<AArrowUp size={24}/>}
                                title={"Shrink Text"}
                                currValue={fontSize}
                                callback={setFontSize}
                                callbackArgs={[fontSize+1]}
                                isDisabled={fontSize>=2}
                                isHidden={false}
                                transitionClasses={transitionClasses}
                                currentTheme={currentTheme}
                            />
                        </div>
                    </div>
                    <hr className="border-stone-500 my-4"/>
                    <div style={{fontSize:`${fontSizeScale*1.2}rem`}}>
                        <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw]}
                        components={{
                            // headings
                            h1: ({ children }) => (
                                <h1 className="text-[2.5em] font-bold my-2 pb-1 border-b border-stone-500/30">
                                    {children}
                                </h1>
                            ),
                            h2: ({ children }) => (
                                <h2 className="text-[2em] font-bold my-2">{children}</h2>
                            ),
                            h3: ({ children }) => (
                                <h3 className="text-[1.75em] font-semibold my-1.5">{children}</h3>
                            ),
                            h4: ({ children }) => (
                                <h4 className="text-[1.5em] font-semibold my-1">{children}</h4>
                            ),
                            h5: ({ children }) => (
                                <h5 className="text-[1.25em] font-semibold my-1">{children}</h5>
                            ),
                            h6: ({ children }) => (
                                <h6 className="text-[1.1em] font-medium my-0.5">{children}</h6>
                            ),

                            // links
                            a: ({ href, children }) => (
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`underline underline-offset-2 font-medium transition-opacity hover:opacity-80 ${
                                        currentTheme === "D"
                                                ? "text-olive-300"
                                                : "text-olive-700"
                                    }`}
                                >
                                    {children}
                                </a>
                            ),

                            // paragraphs
                            p: ({ children, node }) => {
                                const isImageOnlyParagraph =
                                    node?.children?.filter((child: any) => child.type !== "text" || child.value.trim() !== "").length === 1 &&
                                    node?.children?.some(
                                        (child: any) => child.type === "element" && child.tagName === "img"
                                    );

                                if (isImageOnlyParagraph) return (<>{children}</>);


                                return (
                                    <p className="mb-8 last:mb-0 leading-relaxed">{children}</p>
                                );
                            },

                            // unwrap default <pre> wrapper to prevent <pre> -> <div> nesting errors
                            pre: ({ children }) => <>{children}</>,

                            // code blocks & inline code
                            code: ({ node, className, children, ...props }: any) => {
                                const content = String(children).replace(/\n$/, "");
                                const match = /language-(\w+)/.exec(className || "");
                                const language = match ? match[1] : "";
                                
                                const isInline = !className && !String(children).includes("\n");

                                if (isInline) {
                                    return (
                                        <code
                                            className={`px-1.5 py-0.5 rounded text-lg font-mono ${
                                                currentTheme === "D"
                                                    ? "bg-stone-900 text-olive-300"
                                                    : "bg-stone-100 text-olive-800"
                                            }`}
                                            {...props}
                                        >
                                            {children}
                                        </code>
                                    );
                                }

                                return (
                                    <div className="relative group my-2">
                                        {/* header bar with download button */}
                                        <div
                                            className={`flex justify-between items-center px-3 py-1.5 rounded-t-lg text-sm border-b ${
                                                currentTheme === "D"
                                                    ? "bg-stone-900 border-stone-800 text-stone-400"
                                                    : "bg-stone-200 border-stone-300 text-stone-600"
                                            }`}
                                        >
                                            <span>{language || "text"}</span>
                                            <button
                                                onClick={() => {
                                                    const ext =
                                                        language === "csv"
                                                            ? "csv"
                                                            : language === "json"
                                                            ? "json"
                                                            : "txt";
                                                    const mime =
                                                        language === "csv"
                                                            ? "text/csv"
                                                            : language === "json"
                                                            ? "application/json"
                                                            : "text/plain";
                                                    downloadFile(content, `portfolio_export.${ext}`, mime);
                                                }}
                                                className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
                                            >
                                                <Download size={16} />
                                                <span>Download .{language || "txt"}</span>
                                            </button>
                                        </div>

                                        {/* code content */}
                                        <pre
                                            className={`p-2.5 rounded-b-lg text-lg overflow-x-auto font-bold ${
                                                currentTheme === "D"
                                                    ? "bg-stone-900 text-stone-200"
                                                    : "bg-stone-100 text-stone-800"
                                            }`}
                                        >
                                            <code className="font-mono" {...props}>
                                                {children}
                                            </code>
                                        </pre>
                                    </div>
                                );
                            },

                            blockquote: ({ children }) => (
                                <blockquote className="border-l-2 border-stone-400 pl-3 italic my-8 opacity-90">
                                    {children}
                                </blockquote>
                            ),
                            
                            b: ({ children }) => (
                                <b>{children}</b>
                            ),
                            table: ({ children }) => (
                                <table className="overflow-x-auto my-4 text-left border border-stone-500 rounded-2xl">
                                    {children}
                                </table>
                            ),
                            thead: ({ children }) => (
                                <thead className={`${currentTheme==="D" ? "bg-stone-800" : "bg-stone-200"}`}>
                                    {children}
                                </thead>
                            ),
                            tbody: ({ children }) => (
                                <tbody>
                                    {children}
                                </tbody>
                            ),
                            tr: ({ children }) => (
                                <tr className="hover:bg-stone-500/10">
                                    {children}
                                </tr>
                            ),
                            th: ({ children }) => (
                                <th className="px-4 py-3 font-bold border border-stone-500">
                                    {children}
                                </th>
                            ),
                            td: ({ children }) => (
                                <td className="px-4 py-3 border border-stone-500">
                                    {children}
                                </td>
                            ),
                            ul: ({ children }) => (
                                <ul className="my-4 ml-6 list-disc space-y-2 marker:text-stone-400">
                                    {children}
                                </ul>
                            ),

                            ol: ({ children }) => (
                                <ol className="my-4 ml-6 list-decimal space-y-2 marker:text-stone-400">
                                    {children}
                                </ol>
                            ),

                            li: ({ children }) => (
                                <li className="pl-1 leading-relaxed">
                                    {children}
                                </li>
                            ),
                            img: ({ src, alt, width }) => (
                                <figure className="my-6 flex flex-col items-center gap-2">
                                    <img
                                    src={src}
                                    alt={alt || ""}
                                    width={width}
                                    style={{ width: width ? `${width}px` : undefined, height: "auto" }}
                                    className={`my-6 ${isSmallScreen ? "w-full" : "w-3/4"} rounded-xl object-cover`}
                                    loading="lazy"
                                    />
                                    {alt && (
                                        <figcaption className="text-md opacity-50 italic text-center">
                                            {alt}
                                        </figcaption>
                                    )}
                                </figure>
                            ),
                        }}
                    >
                        {blogTextHTML}
                        {/* {`
# Heading 1

## Heading 2

This is **bold**, this is *italic*, and this is ~~strikethrough~~.

- First item
- Second item
- Third item

> This is a blockquote.

\`inline code\`

[Google](https://google.com)
    `} */}
                    </ReactMarkdown>
                    </div>
                </main>
            </div>
            <FooterComponent
                content={footerContent}
                currentTheme={currentTheme}
                transitionClasses={transitionClasses}
            />

            {/* disable now for users to focus on reading */}
            {/* <AdditionalCanvas
                canvasObj={additionalCanvasCurrTheme}
                currentTheme={currentTheme}
            /> */}
        </div>
    )
}