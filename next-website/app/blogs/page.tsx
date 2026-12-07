"use client"
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "@/app/components/LanguageContext";
import Navbar from "@/app/components/Navbar";
import { content } from "@/app/globals";
import { BlogObj } from "./BlogComponents";

export default function Blog() {
    // STATES
    const { selectedLanguage, setSelectedLanguage } = useLanguage();
    const [currentTheme, setCurrentTheme] = useState("D");
    const [layoutWidth, setLayoutWidth] = useState("N");

    // REFS
    const containerRef = useRef<HTMLDivElement>(null);
    const navbarRef = useRef<HTMLDivElement>(null);
    const headerRef = useRef<HTMLElement>(null);

    // const footerContent = content[selectedLanguage]["footer"];
    const blogObj = content[selectedLanguage]["blogs"];
    const blogsList = blogObj["blogsList"];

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
    };

    const [textDecorationList, setTextDecorationList] = useState<TextDecoration[]>([]);
    const spawnTextDecoration = (
        text: string,
        size: number = 20,
        cooldown: number = 4000,
        currLifespan: number = 0,
        speed: number = 10,
        x: number = 0,
        y: number = 0
    ) => {
        setTextDecorationList((prev)=>[
            ...prev.slice(-14),
            {text,size,cooldown,currLifespan,speed,x,y}
        ]);
    }

    const textDecorationItems = blogObj["textDecorationItems"];

    const spawnTextThrottle = (minDelay: number = 500, maxDelay: number = 2000) => {
        let timeoutId: ReturnType<typeof setTimeout>;
        let isActive = true;

        const spawn = () => {
            if (!isActive) return;

            const randomIndex = Math.floor(Math.random()*textDecorationItems.length);

            // get header element height
            let headerElement = headerRef.current;
            const y = headerElement ? 
            Math.round(Math.random()*headerElement.clientHeight) : 0;

            const text = textDecorationItems[randomIndex];
            spawnTextDecoration(text,
                Math.round(10+Math.random()*6),
                Math.round(Math.random()*1000+1000),
                0,
                Math.random()*0.5+0.5,
                0,
                y
            );
            const delay = Math.round(Math.random()*(maxDelay-minDelay)+minDelay);

            timeoutId = setTimeout(spawn, delay);
        }

        spawn();

        return () => {
            isActive = false;
            clearTimeout(timeoutId);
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

        const interval = setInterval(()=>{
            setTextDecorationList((prev)=>{
                let res = [...prev];
                for (let i = res.length - 1; i >= 0; i--) {
                    res[i]["x"] += res[i]["speed"];
                    if (++res[i]["currLifespan"]>res[i]["cooldown"]) {
                        res.splice(i,1);
                    }
                }
                return res;
            });
        }, 25)

        return () => clearInterval(interval);
    },[]);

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
                    <header ref={headerRef} className="text-center my-24 relative">
                        <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none" id="floating-text-decorations">
                            {
                                textDecorationList.map((item,index)=>{
                                    return (
                                        <p className="font-light opacity-50 absolute whitespace-nowrap" style={
                                            {
                                                fontSize:`${item.size}px`,
                                                left:`${item.x}px`,
                                                top:`${item.y}px`
                                            }
                                        } key={`text-${index}`}>{item.text}</p>
                                    )
                                })
                            }
                        </div>

                        <h1 className="text-6xl lg:text-8xl font-bold tracking-tight mb-4">
                            {blogObj["header"]}
                        </h1>
                        <p className="text-lg italic font-light opacity-80">
                            {blogObj["subheader"]}
                        </p>
                    </header>

                    <main className={`${layoutWidth === "N" ? "xl:w-6/9 w-8/9" : "w-8/9"} mx-auto mb-48 ${transitionClasses}`}>
                        
                        {/* CUSTOM MESSAGE IF APPLICABLE */}
                        <div className={`p-4 mb-8 rounded-2xl border border-stone-500 ${currentTheme === "D" ? "bg-stone-800" : "bg-stone-300"} ${transitionClasses}`}>
                            <p className="text-lg italic">I've got more articles that I'm planning to work on, so stay tuned for future updates!</p>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
                            {blogsList.map((blog: any, index: number) => {
                                const { title, date, blogTextHTML, imgThumbnailURL } = blog;
                                return (
                                    <BlogObj
                                        key={`blog-${index}`}
                                        id={index}
                                        date={date}
                                        title={title}
                                        blogTextHTML={blogTextHTML}
                                        imgThumbnailURL={imgThumbnailURL}
                                        currentTheme={currentTheme}
                                        transitionClasses={transitionClasses}
                                    />
                                );
                            })}
                        </div>
                    </main>

                    <footer className={`${currentTheme === "D" ? "bg-stone-800" : "bg-stone-400"} text-center ${transitionClasses} py-12`}>
                        <p className="italic font-light text-sm opacity-75 m-0">
                            Made with 🤍 using Next.js & Three.js!
                        </p>
                    </footer>
                </div>
            </div>
        </div>
    );
}