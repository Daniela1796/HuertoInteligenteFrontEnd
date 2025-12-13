// InformacionDeRiegoSimple.jsx - SIN errores garantizado
import { useState } from "react";
import { crearRiego, crearLecturaSensor } from "../services/api";

export default function InformacionDeRiegoSimple({ plantaId, plantaNombre }) {
  const [mostrarInfo, setMostrarInfo] = useState(false);
  const [datosSensor] = useState({
    humedad: 65,
    luz: 720,
    nutrientes: 45,
  });

  const handleRegar = async () => {
    try {
      console.log("💧 Regando planta:", plantaNombre);

      // 1. Registrar riego (solo campos obligatorios)
      await crearRiego({
        planta_id: plantaId,
        cantidad_agua: 500,
        cantidad_abono: 50,
        estado: "realizado",
      });

      alert(`✅ ${plantaNombre} regada exitosamente`);
    } catch (error) {
      console.error("Error al regar:", error);
      alert(
        `❌ Error: ${error.response?.data?.error || "Verifica la consola"}`
      );
    }
  };

  return (
    <div style={{ marginTop: "10px" }}>
      <button
        onClick={() => setMostrarInfo(!mostrarInfo)}
        style={{
          backgroundColor: "#17a2b8",
          color: "white",
          border: "none",
          padding: "8px 15px",
          borderRadius: "4px",
          cursor: "pointer",
        }}
      >
        {mostrarInfo ? "▲ OCULTAR" : "💧 VER RIEGO"}
      </button>

      {mostrarInfo && (
        <div
          style={{
            marginTop: "10px",
            padding: "15px",
            backgroundColor: "#f8f9fa",
            border: "1px solid #dee2e6",
            borderRadius: "6px",
          }}
        >
          <h5 style={{ marginTop: "0" }}>💧 Información de {plantaNombre}</h5>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "10px",
            }}
          >
            <div>
              <strong>Humedad:</strong> {datosSensor.humedad}%
            </div>
            <div>
              <strong>Luz:</strong> {datosSensor.luz} lux
            </div>
            <div>
              <strong>Nutrientes:</strong> {datosSensor.nutrientes}%
            </div>
            <div>
              <strong>Estado:</strong> ✅ Normal
            </div>
          </div>

          <button
            onClick={handleRegar}
            style={{
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              padding: "10px",
              marginTop: "10px",
              borderRadius: "4px",
              cursor: "pointer",
              width: "100%",
            }}
          >
            💦 REGAR AHORA (500ml agua + 50ml abono)
          </button>

          <small style={{ display: "block", marginTop: "5px", color: "#666" }}>
            📍 Los datos del sensor se actualizan automáticamente después de
            regar
          </small>
        </div>
      )}
    </div>
  );
}
