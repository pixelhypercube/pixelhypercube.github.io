export default function FooterComponent({content, currentTheme, transitionClasses} : {content: string, currentTheme:string, transitionClasses:string}) {
    return (
        <footer className={`${currentTheme === "D" ? "bg-stone-800" : "bg-stone-400"} text-center ${transitionClasses} py-12`}>
            <p className="italic font-light text-sm opacity-75 m-0">
                {content}
            </p>
        </footer>
    )
}