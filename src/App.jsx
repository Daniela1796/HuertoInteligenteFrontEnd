import "./App.css";
import PanelPlantas from "./pages/PanelPlantas";
import FormularioPlanta from "./components/FormularioPlanta";
import Header from "./components/Header";
import { useState } from "react";

function App() {
  const [reload, setReload] = useState(false);

  return (
    <div className="App">
      {" "}
      {/* Div principal con clase App */}
      <Header />
      <div className="container mt-4">
        {" "}
        {/* Contenedor principal */}
        <div className="row g-4">
          {" "}
          {/* g-4 para gap entre columnas */}
          {/* Columna izquierda - Formulario */}
          <div className="col-12 col-lg-4">
            <div className="card shadow border-0 h-100">
              <div className="card-body">
                <h3 className="card-title mb-3"> Nueva Planta</h3>
                <FormularioPlanta onCreated={() => setReload(!reload)} />
              </div>
            </div>
          </div>
          {/* Columna derecha - Lista de plantas */}
          <div className="col-12 col-lg-8">
            <div className="card shadow border-0 h-100">
              <div className="card-body">
                <PanelPlantas key={reload} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
