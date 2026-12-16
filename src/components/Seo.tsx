import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { metaFor } from "../seo";

export default function Seo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = metaFor(pathname);
    document.title = meta.title;
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", "description");
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", meta.description);
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}
