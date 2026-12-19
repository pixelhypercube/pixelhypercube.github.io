"use client"
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/app/components/LanguageContext";
import Navbar from "@/app/components/Navbar";
import { additionalCanvasCurrTheme, additionalCanvasThemes, content } from "@/app/globals";
import { BlogObj } from "./BlogComponents";
import { View, Preload } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import Canvas3D from "../components/Canvas3D";
import CanvasClearer from "../components/CanvasClearner";
import { X } from "lucide-react";
import AdditionalCanvas from "../components/AdditionalCanvas";
import FooterComponent from "../components/FooterComponent";

export default function Blog() {
    // STATES
    const { selectedLanguage, setSelectedLanguage } = useLanguage();
    const [currentTheme, setCurrentTheme] = useState("D");
    const [layoutWidth, setLayoutWidth] = useState("N");

    const [tagFilters, setTagFilters] = useState<string[]>([]);

    // REFS
    const containerRef = useRef<HTMLDivElement>(null);
    const navbarRef = useRef<HTMLDivElement>(null);
    const headerRef = useRef<HTMLElement>(null);


    // const footerContent = content[selectedLanguage]["footer"];
    const blogObj = content[selectedLanguage]["blogs"];
    const blogsList = blogObj["blogsList"];

    const blogFilterComponent = blogObj["filterComponent"]
    const blogFilterComponentHeader = blogFilterComponent["header"];
    const blogFilterComponentTagsHelp = blogFilterComponent["tagsHelp"];

    const transitionClasses = `transition-all ease-in-out duration-500`;

    // CUSTOM NOTICE DIALOG
    const customNoticeDialog = blogObj["customNoticeDialog"];
    const customNoticeMessage = customNoticeDialog["message"];
    const customNoticeModel = customNoticeDialog["model"];

     // SEARCH DIALOG
    const searchDialog = blogObj["searchDialog"];
    const searchMessage = searchDialog["message"];
    const searchModel = searchDialog["model"];

    const blogTags = blogObj["blogTags"];
    const blogTagCategories = blogObj["blogTagCategories"];

    const handleTagFilterToggle = (tagName: string) => {
        // REMOVE
        if (tagFilters.indexOf(tagName) !== -1) {
            const newTags = [...tagFilters];
            newTags.splice(newTags.indexOf(tagName),1);
            setTagFilters(newTags);
        
        // ADD
        } else {
            const newTags = [...tagFilters];
            newTags.push(tagName);
            setTagFilters(newTags);
        }
    }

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

    
    // TEXT DECORATIONS

    interface TextDecoration {
        text: string;
        size: number;
        cooldown: number;
        currLifespan: number;
        speed: number;
        x: number;
        y: number;

        // STATES
        currState: number; // 1 - typing in, 2 - active, 3 = typing out
        currText: string;
    };

    const [textDecorationList, setTextDecorationList] = useState<TextDecoration[]>([]);
    const spawnTextDecoration = (
        text: string,
        size: number = 20,
        cooldown: number = 4000,
        currLifespan: number = 0,
        speed: number = 10,
        x: number = 0,
        y: number = 0,
        currState: number = 1,
        currText: string = ""
    ) => {
        setTextDecorationList((prev)=>[
            ...prev,
            {text,size,cooldown,currLifespan,speed,x,y,currState,currText}
        ]);
        // setTextDecorationList((prev)=>[
        //     ...prev.slice(-14),
        //     {text,size,cooldown,currLifespan,speed,x,y,currState,currText}
        // ]);
    }

    const textDecorationItems = blogObj["textDecorationItems"];

    const spawnTextThrottle = (minDelay: number = 500, maxDelay: number = 2000) => {
        let timeoutId: ReturnType<typeof setTimeout> | undefined;
        let isActive = true;

        const stopSpawning = () => {
            if (timeoutId !== undefined) {
                clearTimeout(timeoutId);
                timeoutId = undefined as any;
            }
        };

        const spawn = () => {
            if (!isActive || document.hidden) return;

            const randomIndex = Math.floor(Math.random()*textDecorationItems.length);

            // get header element height
            let headerElement = headerRef.current;
            const y = headerElement ? 
            Math.round(Math.random()*(headerElement.clientHeight-75)+75) : 0;
            // const y = 0; // FOR DEBUG

            const text = textDecorationItems[randomIndex];

            spawnTextDecoration(text,
                Math.round(10+Math.random()*6),
                Math.round(Math.random()*1000+2000),
                0,
                Math.random()*0.5+0.1,
                0,
                y
            );
            const delay = Math.round(Math.random()*(maxDelay-minDelay)+minDelay);

            timeoutId = setTimeout(() => {
                timeoutId = undefined;
                spawn();
            }, delay);
        }

        const handleActivityChange = () => {
            if (document.hidden) {
                stopSpawning();
            } else if (timeoutId === undefined) {
                spawn();
            }
        };

        document.addEventListener("visibilitychange", handleActivityChange);
        window.addEventListener("blur", handleActivityChange);
        window.addEventListener("focus", handleActivityChange);

        if (!document.hidden) {
            spawn();
        }

        return () => {
            isActive = false;
            stopSpawning();

            document.removeEventListener("visibilitychange", handleActivityChange);
            window.removeEventListener("blur", handleActivityChange);
            window.removeEventListener("focus", handleActivityChange);
        }
    }


    useEffect(()=>{
        if (textDecorationItems.length === 0) return;

        const textThrottleCleanup = spawnTextThrottle();

        return textThrottleCleanup;
    },[]);

    // for animations
    useEffect(()=>{
        if (textDecorationItems.length === 0) return;

        let stateInterval: ReturnType<typeof setInterval> | undefined;
        let typeInterval: ReturnType<typeof setInterval> | undefined;
        
        const startIntervals = () => {
            if (stateInterval !== undefined || typeInterval !== undefined) return;
            stateInterval = setInterval(()=>{

                setTextDecorationList((prev)=>{
                    let res = [...prev];

                    for (let i = res.length - 1; i >= 0; i--) {

                        // GLOBAL
                        res[i]["x"] += res[i]["speed"];


                        // STATE 2 - when lifespan starts to decrease 
                        if (res[i]["currState"] === 2) 
                            res[i]["currLifespan"]++;
                        
                        // condition for state 3
                        if (res[i]["currLifespan"]>res[i]["cooldown"]) {
                            res[i]["currState"] = 3;
                        }
                    }
                    return res;
                });
            }, 10);

            typeInterval = setInterval(()=>{
                setTextDecorationList((prev)=>{
                    let res = [...prev];

                    for (let i = res.length-1;i>=0;i--) {
                        // STATE 1: 'type' text upon insert into array
                        if (res[i]["currState"] === 1) {
                            let currText = res[i]["currText"];
                            res[i]["currText"] += res[i]["text"][currText.length];
                            if (res[i]["currText"].length >= res[i]["text"].length && res[i]["currText"] == res[i]["text"]) {
                                res[i]["currState"] = 2;
                            }
                        }

                        // STATE 3 - delete the text by 'backspacing'
                        if (res[i]["currState"] === 3) {
                            let str = res[i]["currText"];
                            str = str.slice(0,str.length-1);
                            res[i]["currText"] = str;
                            if (str.length===0) {
                                res.splice(i,1);
                            }
                        }
                    }
                    return res;
                }) 
            },100);
        }

        const stopIntervals = () => {
            clearInterval(stateInterval);
            clearInterval(typeInterval);
            
            stateInterval = undefined as any;
            typeInterval = undefined as any;
        }

        const handleActivityChange = () => {
            if (document.hidden) {
                stopIntervals();
            } else {
                startIntervals();
            }
        };
        
        if (!document.hidden) {
            startIntervals();
        }

        document.addEventListener("visibilitychange", handleActivityChange);

        return () => {
            stopIntervals();

            document.removeEventListener("visibilitychange", handleActivityChange);
        };
    },[]);

    const currBlogsList = blogsList.filter((blog: any)=>{
        return tagFilters.length===0 || 
        tagFilters.some((tag)=>blog.tags.includes(tag))
    });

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

            {/* MAIN CONTENT */}
            <div className="relative z-10 pt-24">
                <div className="flex-col align-middle text-left">
                    <header ref={headerRef} className="text-center h-80 relative flex items-center justify-center">
                        <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none" id="floating-text-decorations">
                            {
                                textDecorationList.map((item,index)=>{
                                    return (
                                        <div className="flex absolute" 
                                        style={
                                            {
                                                fontSize:`${item.size}px`,
                                                left:`${item.x}px`,
                                                top:`${item.y}px`
                                            }
                                        } 
                                        key={`text-${index}`}>
                                            <p className="font-light opacity-35 whitespace-nowrap">{item.currText}
                                            </p>
                                            {item.currState !== 2 ? <p className="animate-pulse opacity-50">|</p> : <></>}
                                        </div>
                                    )
                                })
                            }
                        </div>

                        <div>
                            <h1 className="text-6xl lg:text-8xl font-bold tracking-tight mb-4">
                            {blogObj["header"]}
                            </h1>
                            <p className="text-lg italic font-light opacity-80">
                                {blogObj["subheader"]}
                            </p>
                        </div>
                    </header>

                    <main className={`${layoutWidth === "N" ? "xl:w-6/9 w-8/9" : "w-8/9"} mx-auto my-24 ${transitionClasses}`}>
                        
                        {/* FILTER */}
                        <div>
                            <h2 className="m-0">{blogFilterComponentHeader}</h2>
                            <p className="mb-4 font-light italic">{blogFilterComponentTagsHelp}</p>
                            <div className="flex flex-wrap gap-2">
                                {
                                    Object.keys(blogTags).map((tagName: string, index: number)=>{
                                        const category = blogTags[tagName]["category"];
                                        
                                        // get colors for each cate
                                        let bgColor = currentTheme==="D" ? 
                                        blogTagCategories[category]["color"]["bg"]["dark"] : 
                                        blogTagCategories[category]["color"]["bg"]["light"];
                                        let borderColor = currentTheme==="D" ? 
                                        blogTagCategories[category]["color"]["border"]["dark"] : 
                                        blogTagCategories[category]["color"]["border"]["light"];
                                        let textColor = currentTheme==="D" ? 
                                        blogTagCategories[category]["color"]["text"]["dark"] : 
                                        blogTagCategories[category]["color"]["text"]["light"];
                                        
                                        return (
                                            <div className={`
                                            border
                                            p-2 rounded-full
                                            text-sm
                                            flex
                                            items-center gap-2
                                            transition-all ease-out duration-150
                                            cursor-default
                                            ${tagFilters.length===0 || tagFilters.indexOf(tagName) !== -1 ? 
                                                "opacity-100" : 
                                                "opacity-60"}
                                            `}
                                            style = {
                                                {
                                                    backgroundColor:bgColor,
                                                    borderColor:borderColor,
                                                    color:textColor
                                                }
                                            }
                                            key={`tag-${index}`}
                                            onClick={()=>{
                                                handleTagFilterToggle(tagName);
                                            }}
                                            >
                                                {tagName}
                                            </div>
                                        )
                                    })
                                }
                            </div>
                        </div>

                        <hr className="border-stone-500 my-4" />

                        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
                            {currBlogsList.map((blog: any, index: number) => {
                                const { title, date, tags, blogTextHTML, imgThumbnailURL } = blog;
                                return (
                                    <BlogObj
                                        key={`blog-${index}`}
                                        id={index}
                                        date={date}
                                        tags={tags}
                                        title={title}
                                        blogTextHTML={blogTextHTML}
                                        imgThumbnailURL={imgThumbnailURL}
                                        currentTheme={currentTheme}
                                        transitionClasses={transitionClasses}
                                    />
                                );
                            })}
                        </div>

                        {/* {
                            customNoticeMessage && <div className={`p-4 mb-8 rounded-2xl border border-stone-500 ${currentTheme === "D" ? "bg-stone-800" : "bg-stone-300"} ${transitionClasses}`}>
                            <p className="text-md italic">{customNoticeMessage}</p>
                        </div>
                        } */}

                        {/* DIALOGS */}
                        {
                            currBlogsList.length>0 ? (
                                <div className="relative flex flex-col justify-center items-center h-80 w-full">
                                    {customNoticeModel && (
                                        <Canvas3D 
                                            autoRotateSpeed={0}
                                            voxelJson={customNoticeModel}
                                            className="h-full w-full"
                                        />
                                    )}

                                    {customNoticeMessage && (
                                        <p className="text-md italic text-center">
                                            {customNoticeMessage}
                                        </p>
                                    )}
                                </div>
                            ) :
                            (
                                <div className="relative flex flex-col justify-center items-center h-80 w-full">
                                    {searchModel && (
                                        <Canvas3D 
                                            autoRotateSpeed={0}
                                            voxelJson={searchModel}
                                            className="h-full w-full"
                                        />
                                    )}

                                    {searchMessage && (
                                        <p className="text-md italic text-center">
                                            {searchMessage}
                                        </p>
                                    )}
                                </div>
                            )
                        }
                    </main>

                    
                </div>
            </div>
            <FooterComponent
                content={footerContent}
                currentTheme={currentTheme}
                transitionClasses={transitionClasses}
            />
            {/* GLOBAL CANVAS */}
            <Canvas 
                eventSource={containerRef as React.RefObject<HTMLElement>}
                className="fixed! inset-0! pointer-events-none z-20"
                events={undefined}
                camera={{fov: 10, zoom: 0.5}}
            >
                <CanvasClearer/>
                <View.Port />
                <Preload all/>
            </Canvas>
            <AdditionalCanvas
                canvasObj={additionalCanvasCurrTheme}
                currentTheme={currentTheme}
            />
        </div>
    );
}