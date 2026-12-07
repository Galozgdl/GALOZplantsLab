import Header from "./components/Header";
import Historia from "./components/Historia";
import Catalogo from "./components/Catalogo";
import Galeria from "./components/Galeria";
import Servicios from "./components/Servicios";
import Zonas from "./components/Zonas";
import ComoPedir from "./components/ComoPedir";
import Faq from "./components/Faq";
import Footer from "./components/Footer";
import Carrito, { BotonFlotante } from "./components/Carrito";
import Checkout from "./components/Checkout";

export default function App() {
  return (
    <div className="grain">
      <Header />
      <main>
        <Historia />
        <Catalogo />
        <Galeria />
        <Servicios />
        <Zonas />
        <ComoPedir />
        <Faq />
      </main>
      <Footer />
      <BotonFlotante />
      <Carrito />
      <Checkout />
    </div>
  );
}
