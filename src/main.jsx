import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { CatalogoProvider } from "./context/Catalogo";
import { CarritoProvider } from "./context/Carrito";
import App from "./App";
import "./index.css";

// /admin: panel de inventario para administradores (login con Google)
const Admin = lazy(() => import("./admin/Admin"));
const esAdmin = window.location.pathname.replace(/\/+$/, "") === `${import.meta.env.BASE_URL}admin`;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      {esAdmin ? (
        <Suspense fallback={null}>
          <Admin />
        </Suspense>
      ) : (
        <CatalogoProvider>
          <CarritoProvider>
            <App />
          </CarritoProvider>
        </CatalogoProvider>
      )}
    </MotionConfig>
  </StrictMode>
);
