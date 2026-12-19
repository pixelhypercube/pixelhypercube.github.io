export default function FooterComponent({currentTheme, transitionClasses} : {currentTheme:string, transitionClasses:string}) {
    return (
        <footer className={`${currentTheme === "D" ? "bg-stone-800" : "bg-stone-400"} text-center ${transitionClasses} py-12`}>
            <p className="italic font-light text-sm opacity-75 m-0">
                Made with 🤍 using Next.js & Three.js!
            </p>
        </footer>
    )
}