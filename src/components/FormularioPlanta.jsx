import { useState } from "react";
import { crearPlanta } from "../services/api";

export default function FormularioPlanta({ onCreated }) {
  const [form, setForm] = useState({
    nombre: "",
    tipo: "",
    descripcion: "",
    fecha_plantacion: "",
    estado_general: "creciendo", // Valor por defecto, no vacío
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await crearPlanta(form);

      alert("Planta registrada correctamente");

      setForm({
        nombre: "",
        tipo: "",
        descripcion: "",
        fecha_plantacion: "",
        estado_general: "creciendo", // Resetear con valor por defecto
      });

      onCreated(); // refrescar lista en el componente padre
    } catch (error) {
      alert("Error registrando la planta");
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: "30px" }}>
      <h2>Registrar nueva planta</h2>

      <input
        type="text"
        name="nombre"
        placeholder="Nombre de la planta"
        value={form.nombre}
        onChange={handleChange}
        required
      />
      <br />
      <br />

      <input
        type="text"
        name="tipo"
        placeholder="Hortaliza, fruta, tubérculo, ..."
        value={form.tipo}
        onChange={handleChange}
        required
      />
      <br />
      <br />

      <input
        type="text"
        name="descripcion"
        placeholder="características de la planta"
        value={form.descripcion}
        onChange={handleChange}
        required
      />
      <br />
      <br />

      {/* ERROR CORREGIDO: form.fecha_plantacion en lugar de form.edad */}
      <input
        type="date"
        name="fecha_plantacion"
        value={form.fecha_plantacion} // ← CORREGIDO
        onChange={handleChange}
        required
      />
      <br />
      <br />

      <input
        type="text"
        name="estado_general"
        placeholder="saludable, marchita, en recuperación"
        value={form.estado_general}
        onChange={handleChange}
        required
      />
      <br />
      <br />

      <button type="submit">Guardar planta</button>
    </form>
  );
}
