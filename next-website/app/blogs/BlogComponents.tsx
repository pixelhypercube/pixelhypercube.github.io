import { useState } from "react";

interface BlogProps {
    id: number;
    date: Date;
    title: string;
    blogTextHTML?: string;
    imgThumbnailURL: string;
    currentTheme?: string;
    transitionClasses?: string;
    href?: string;
    onClick?: (id: number) => void;
}

export function BlogObj({
    id,
    date,
    title,
    blogTextHTML,
    imgThumbnailURL,
    currentTheme = "",
    transitionClasses = "",
    href,
    onClick,
}: BlogProps) {
    const [isHovering, setIsHovering] = useState(false);

    const handleClick = (e: React.MouseEvent) => {
        if (onClick) {
            e.preventDefault();
            onClick(id);
        }
    };

    // strips HTML tags to show a clean plain-text snippet on the card
    const snippet = blogTextHTML
        ? blogTextHTML.replace(/<[^>]*>?/gm, "").slice(0, 120) + "..."
        : "";

    return (
        <article
        onMouseEnter={()=>setIsHovering(true)}
        onMouseLeave={()=>setIsHovering(false)}
        className={`blog-card ${currentTheme} ${transitionClasses}`.trim()}
        >
            <a
                href={href || `/blogs/${id}`}
                onClick={handleClick}
                className="blog-card-link"
                aria-label={`Read post: ${title}`}
            >
                <div className="blog-card-media">
                <img
                    src={imgThumbnailURL}
                    alt={title}
                    loading="lazy"
                    className="blog-card-img rounded-t-2xl"
                />
                </div>

                <div className={`blog-card-body rounded-b-2xl ${currentTheme==="D" ? `${isHovering ? "bg-stone-700" : "bg-stone-800"}` : `${isHovering ? "bg-stone-400" : "bg-stone-300"}`} p-4 ${transitionClasses}`}>
                    <p className={`${currentTheme === "D" ? "text-stone-300" : "text-stone-600"} ${transitionClasses}`}>{date.toLocaleDateString("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    }).toUpperCase()}</p>
                    <h4 className="blog-card-title">{title}</h4>
                    {/* <hr className="border-stone-500 my-4"/> */}
                    {snippet && <p className="blog-card-snippet">{snippet}</p>}
                    <hr className="border-stone-500 my-4"/>
                    <span className="blog-card-cta">Read more &rarr;</span>
                </div>
            </a>
        </article>
    );
}

// interface BlogPieceProps {
//     blogInfo: BlogProps;
// }

// export function BlogPiece({
//     blogInfo
// } : BlogPieceProps) {
//     const []
//     return (
//         <div></div>
//     )
// }