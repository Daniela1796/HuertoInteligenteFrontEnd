
import ListaPlantas from "./components/ListaPlantas";
import FormularioPlanta from "./components/FormularioPlanta";
import { useState } from "react";

function App() {
  const [reload, setReload] = useState(false);

  return (
    <div style={{ padding: "40px" }}>
      <h1>Gestión del huerto tecnológico</h1>

      <FormularioPlanta onCreated={() => setReload(!reload)} />

      <ListaPlantas key={reload} />
    </div>
  );
}

export default App;
