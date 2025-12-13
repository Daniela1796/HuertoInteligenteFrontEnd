import "./App.css";
import PanelPlantas from "./pages/PanelPlantas";
import FormularioPlanta from "./components/FormularioPlanta";
import Header from "./components/Header";
import { useState } from "react";

function App() {
  const [reload, setReload] = useState(false);

  return (
    <>
      <Header />

      <main className="container-fluid center py-20">
        <div className="row">
          {/* Formulario en la izquierda */}
          <div className="col-lg-4 col-md-12 mb-8">
            <div className="card shadow-sm">
              <div className="card-body">
                <FormularioPlanta onCreated={() => setReload(!reload)} />
              </div>
            </div>
          </div>

          {/* Lista de plantas en la derecha */}
          <div className="col-lg-8 col-md-12">
            <div className="card shadow-sm">
              <div className="card-body">
                <PanelPlantas key={reload} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default App;
