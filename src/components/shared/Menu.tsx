import Logo from "./Logo";

// Menú provisional: se reemplaza completo en la rama del Navbar
const Menu = () => (
  <header className="sticky top-0 z-40 border-b border-borde bg-fondo/90 backdrop-blur">
    <nav className="mx-auto flex h-16 max-w-6xl items-center px-4 sm:px-6">
      <Logo />
    </nav>
  </header>
);

export default Menu;
