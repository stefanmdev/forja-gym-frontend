import { useEffect } from "react";
import { useLocation } from "react-router";

// React Router no mueve el scroll al cambiar de página.
// Este componente sube al inicio, o baja hasta la sección del #ancla (por ejemplo /#planes).
const ScrollAlInicio = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      document.querySelector(hash)?.scrollIntoView();
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

export default ScrollAlInicio;
