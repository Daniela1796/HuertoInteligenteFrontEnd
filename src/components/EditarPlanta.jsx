import { useState, useEffect } from "react";
import { actualizarPlanta } from "../services/api";
import Alerta from "./Alerta";
import Loading from "./Loading";

export default function EditarPlantaModal({ 
  planta, 
  show, 
  onClose, 
  onActualizada 
}) {
  const [form, setForm] = useState({
    nombre: "",
    tipo: "",
    descripcion: "",
    fecha_plantacion: "",
    estado_general: "",
  });

  const [alert, setAlert] = useState({ mensaje: "", tipo: "" });
  const [loading, setLoading] = useState(false);

  // Cargar datos de la planta cuando se abre el modal
  useEffect(() => {
    if (planta && show) {
      setForm({
        nombre: planta.nombre || "",
        tipo: planta.tipo || "",
        descripcion: planta.descripcion || "",
        fecha_plantacion: planta.fecha_plantacion 
          ? new Date(planta.fecha_plantacion).toISOString().split("T")[0]
          : "",
        estado_general: planta.estado_general || "creciendo",
      });
      setAlert({ mensaje: "", tipo: "" });
    }
  }, [planta, show]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.nombre.trim()) {
      setAlert({
        mensaje: "El nombre de la planta es requerido",
        tipo: "warning",
      });
      return;
    }

    try {
      setLoading(true);
      setAlert({
        mensaje: "Actualizando planta...",
        tipo: "info",
      });

      await actualizarPlanta(planta.id, form);

      setAlert({
        mensaje: `¡${form.nombre} actualizada exitosamente!`,
        tipo: "success",
      });

      // Cerrar modal después de 1.5 segundos
      setTimeout(() => {
        onActualizada();
        onClose();
      }, 1500);

    } catch (error) {
      console.error("Error actualizando planta:", error);
      setAlert({
        mensaje: "Error al actualizar la planta",
        tipo: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div 
      className="modal fade show" 
      style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
      tabIndex="-1"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header bg-primary text-white">
            <h5 className="modal-title">
              ✏️ Editar Planta: {planta?.nombre}
            </h5>
            <button 
              type="button" 
              className="btn-close btn-close-white"
              onClick={onClose}
              disabled={loading}
            ></button>
          </div>

          <div className="modal-body">
            {alert.mensaje && (
              <div className="mb-3">
                <Alerta 
                  mensaje={alert.mensaje} 
                  tipo={alert.tipo}
                  onCerrar={() => setAlert({ mensaje: "", tipo: "" })}
                />
              </div>
            )}

            {loading && (
              <Loading 
                texto="Guardando cambios..."
                tamaño="sm"
                visible={loading}
              />
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Nombre *</label>
                <input
                  type="text"
                  name="nombre"
                  className="form-control"
                  value={form.nombre}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Tipo</label>
                <input
                  type="text"
                  name="tipo"
                  className="form-control"
                  value={form.tipo}
                  onChange={handleChange}
                  disabled={loading}
                  placeholder="Ej: Hortaliza, aromática, frutal"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Descripción</label>
                <textarea
                  name="descripcion"
                  className="form-control"
                  value={form.descripcion}
                  onChange={handleChange}
                  disabled={loading}
                  rows="3"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Fecha de plantación</label>
                <input
                  type="date"
                  name="fecha_plantacion"
                  className="form-control"
                  value={form.fecha_plantacion}
                  onChange={handleChange}
                  disabled={loading}
                  max={new Date().toISOString().split("T")[0]}
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Estado</label>
                <select
                  name="estado_general"
                  className="form-select"
                  value={form.estado_general}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="creciendo">🌱 Creciendo</option>
                  <option value="saludable">✅ Saludable</option>
                  <option value="marchita">🥀 Marchita</option>
                  <option value="enferma">🤒 Enferma</option>
                  <option value="recuperacion">🔄 En recuperación</option>
                  <option value="optima">🌟 Óptima</option>
                </select>
              </div>

              <div className="modal-footer border-top-0">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onClose}
                  disabled={loading}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "Guardando..." : "💾 Guardar Cambios"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}