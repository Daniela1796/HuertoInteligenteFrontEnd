import { useState } from "react";
import { crearPlanta } from "../services/api";
import Alerta from "./Alerta";
import Loading from "./Loading";

export default function FormularioPlanta({ onCreated }) {
  const [form, setForm] = useState({
    nombre: "",
    tipo: "",
    descripcion: "",
    fecha_plantacion: "",
    estado_general: "",
  });

  const [alert, setAlert] = useState({ mensaje: "", tipo: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Limpiar alerta anterior
    setAlert({ mensaje: "", tipo: "" });

    // Validación personalizada (reemplaza el required de HTML)
    if (!form.nombre || form.nombre.trim() === "") {
      setAlert({
        mensaje: "Por favor, ingresa el nombre de la planta",
        tipo: "warning",
      });

      // Hacer focus en el campo
      document.getElementsByName("nombre")[0]?.focus();
      return;
    }

    if (!form.fecha_plantacion) {
      setAlert({
        mensaje: "Por favor, selecciona la fecha de plantación",
        tipo: "warning",
      });
      document.getElementsByName("fecha_plantacion")[0]?.focus();
      return;
    }

    // Validar que la fecha no sea futura
    const fechaSeleccionada = new Date(form.fecha_plantacion);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0); // Quitar hora para comparar solo fecha

    if (fechaSeleccionada < hoy) {
      // Formatear fecha para mostrarla bien
      const hoyFormateado = hoy.toLocaleDateString("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      setAlert({
        mensaje: `La fecha de plantación es errónea. Por favor introduce una fecha mayor a hoy (${hoyFormateado})`, // ← Usa backticks ``
        tipo: "warning",
      });
      document.getElementsByName("fecha_plantacion")[0]?.focus();
      return;
    }

    try {
      setLoading(true);

      // Mostrar alerta de carga
      setAlert({
        mensaje: "Registrando planta en el sistema...",
        tipo: "info",
      });

      await crearPlanta(form);

      // Mostrar alerta de éxito
      setAlert({
        mensaje: `¡${form.nombre} ha sido registrada exitosamente!`,
        tipo: "success",
      });

      // Resetear formulario
      setForm({
        nombre: "",
        tipo: "",
        descripcion: "",
        fecha_plantacion: "",
        estado_general: "",
      });

      // Notificar al componente padre
      onCreated();
    } catch (error) {
      console.error("Error al registrar planta:", error);

      let errorMessage = "No se pudo registrar la planta. Intenta nuevamente.";

      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message.includes("Network")) {
        errorMessage = "Error de conexión. Verifica tu internet.";
      }

      setAlert({
        mensaje: errorMessage,
        tipo: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  const cerrarAlerta = () => {
    setAlert({ mensaje: "", tipo: "" });
  };

  return (
    <div className="form-card position-relative">
      {/* Loading overlay */}
      {loading && (
        <Loading
          texto="Procesando registro..."
          overlay={true}
          color="primary"
          visible={loading}
          className="rounded"
        />
      )}

      {/* Alerta de Bootstrap */}
      {alert.mensaje && (
        <div className="mb-3">
          <Alerta
            mensaje={alert.mensaje}
            tipo={alert.tipo}
            onCerrar={cerrarAlerta}
          />
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{ marginBottom: "30px" }}
        className="form-grid"
        noValidate // ✅ IMPORTANTE: Deshabilita validaciones nativas
      >
        <h2>Registrar nueva planta</h2>

        <div className="mb-3">
          <input
            type="text"
            name="nombre"
            placeholder="Nombre de la planta *"
            value={form.nombre}
            onChange={handleChange}
            className="input-field form-control" // Añadí form-control
            disabled={loading}
          />
          <small className="form-text text-muted">Campo obligatorio</small>
        </div>

        <div className="mb-3">
          <input
            type="text"
            name="tipo"
            placeholder="Ejemplo: Hortaliza, fruta, tubérculo..."
            value={form.tipo}
            onChange={handleChange}
            className="input-field form-control"
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <input
            type="text"
            name="descripcion"
            placeholder="Describe las características de la planta"
            value={form.descripcion}
            onChange={handleChange}
            className="input-field form-control"
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <input
            type="date"
            name="fecha_plantacion"
            value={form.fecha_plantacion}
            onChange={handleChange}
            className="input-field form-control"
            disabled={loading}
          />
        </div>

        <div className="mb-3">
          <input
            type="text"
            name="estado_general"
            placeholder="Ejemplo: Saludable, marchita, en recuperación"
            value={form.estado_general}
            onChange={handleChange}
            className="input-field form-control"
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={loading}
        >
          {loading ? "Registrando..." : "Guardar planta"}
        </button>
      </form>
    </div>
  );
}
