import { useEffect, useState } from "react";
import {
  getPlantas,
  eliminarPlanta,
  crearRiego,
  crearLecturaSensor,
  getUltimaLectura,
} from "../services/api";
import Alerta from "../components/Alerta";
import ModalConfirmacion from "../components/Modal";

export default function ListaPlantas() {
  const [plantas, setPlantas] = useState([]);
  const [infoVisible, setInfoVisible] = useState({});
  const [loading, setLoading] = useState(false);
  const [datosSensores, setDatosSensores] = useState({});

  // ✅ Estado para alertas
  const [alerta, setAlerta] = useState({
    mostrar: false,
    mensaje: "",
    tipo: "",
  });

  // ✅ Estado para modal
  const [modal, setModal] = useState({
    mostrar: false,
    plantaId: null,
    plantaInfo: null,
    tipo: "eliminar",
  });

  // ✅ Funciones para alertas
  const mostrarAlerta = (mensaje, tipo = "info") => {
    setAlerta({ mostrar: true, mensaje, tipo });
    setTimeout(() => {
      setAlerta((prev) => ({ ...prev, mostrar: false }));
    }, 5000);
  };

  const cerrarAlerta = () => {
    setAlerta((prev) => ({ ...prev, mostrar: false }));
  };

  // ✅ Funciones para modal
  const abrirModal = (plantaId, plantaInfo, tipo) => {
    setModal({ mostrar: true, plantaId, plantaInfo, tipo });
  };

  const cerrarModal = () => {
    setModal({
      mostrar: false,
      plantaId: null,
      plantaInfo: null,
      tipo: "eliminar",
    });
  };

  useEffect(() => {
    cargarPlantas();
  }, []);

  const cargarPlantas = async () => {
    try {
      setLoading(true);
      console.log("🔄 Cargando plantas...");
      const response = await getPlantas();
      const datos = response.data?.data || response.data || [];
      setPlantas(datos);
      console.log("✅ Plantas cargadas:", datos);

      await cargarDatosSensores(datos);
    } catch (error) {
      console.error("❌ Error cargando plantas:", error);
      mostrarAlerta("Error al cargar plantas", "danger");
    } finally {
      setLoading(false);
    }
  };

  const cargarDatosSensores = async (listaPlantas) => {
    try {
      console.log(
        "📡 Cargando datos de sensores para",
        listaPlantas.length,
        "plantas"
      );
      const nuevosDatos = {};

      for (const planta of listaPlantas) {
        try {
          const response = await getUltimaLectura(planta.id);
          const lectura = response.data?.data || response.data;

          if (lectura && lectura.humedad !== undefined) {
            nuevosDatos[planta.id] = {
              humedad: lectura.humedad || 0,
              luz: lectura.luz || 0,
              nutrientes: lectura.nutrientes || 0,
              actualizado: lectura.fecha_registro
                ? new Date(lectura.fecha_registro).toLocaleTimeString("es-ES", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Recién",
            };
          } else {
            const datosIniciales = {
              planta_id: planta.id,
              humedad: Math.floor(Math.random() * (50 - 30 + 1)) + 30,
              luz: Math.floor(Math.random() * (700 - 600 + 1)) + 600,
              nutrientes: Math.floor(Math.random() * (40 - 20 + 1)) + 20,
            };

            await crearLecturaSensor(datosIniciales);

            nuevosDatos[planta.id] = {
              humedad: datosIniciales.humedad,
              luz: datosIniciales.luz,
              nutrientes: datosIniciales.nutrientes,
              actualizado: "Ahora",
            };
          }
        } catch (error) {
          console.error(
            `❌ Error obteniendo sensor de planta ${planta.id}:`,
            error.message
          );

          try {
            const datosIniciales = {
              planta_id: planta.id,
              humedad: Math.floor(Math.random() * (50 - 30 + 1)) + 30,
              luz: Math.floor(Math.random() * (700 - 600 + 1)) + 600,
              nutrientes: Math.floor(Math.random() * (40 - 20 + 1)) + 20,
            };

            await crearLecturaSensor(datosIniciales);

            nuevosDatos[planta.id] = {
              humedad: datosIniciales.humedad,
              luz: datosIniciales.luz,
              nutrientes: datosIniciales.nutrientes,
              actualizado: "Ahora",
            };
          } catch (err2) {
            nuevosDatos[planta.id] = {
              humedad: 0,
              luz: 0,
              nutrientes: 0,
              actualizado: "Sin datos",
            };
          }
        }
      }

      setDatosSensores(nuevosDatos);
    } catch (error) {
      console.error("❌ Error general cargando sensores:", error);
    }
  };

  const toggleInfo = (plantaId, tipo) => {
    setInfoVisible((prev) => ({
      ...prev,
      [plantaId]: prev[plantaId] === tipo ? null : tipo,
    }));
  };

  // ✅ Función modificada para usar el modal
  const handleRegar = async () => {
    if (!modal.plantaId || !modal.plantaInfo) return;

    try {
      const plantaId = modal.plantaId;
      const plantaNombre = modal.plantaInfo.nombre;

      console.log(`💧 Iniciando riego de ${plantaNombre}...`);

      const cantidadAgua = Math.floor(Math.random() * (650 - 350 + 1)) + 350;
      const cantidadAbono = Math.floor(Math.random() * (70 - 30 + 1)) + 30;

      const riegoData = {
        planta_id: plantaId,
        fecha_riego: new Date().toISOString().slice(0, 19).replace("T", " "),
        cantidad_agua: cantidadAgua,
        cantidad_abono: cantidadAbono,
        estado: "realizado",
      };

      await crearRiego(riegoData);

      const sensorData = {
        planta_id: plantaId,
        humedad: Math.floor(Math.random() * (95 - 75 + 1)) + 75,
        luz: Math.floor(Math.random() * (800 - 600 + 1)) + 600,
        nutrientes: Math.floor(Math.random() * (70 - 50 + 1)) + 50,
      };

      await crearLecturaSensor(sensorData);

      setDatosSensores((prev) => ({
        ...prev,
        [plantaId]: {
          humedad: sensorData.humedad,
          luz: sensorData.luz,
          nutrientes: sensorData.nutrientes,
          actualizado: new Date().toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      }));

      cerrarModal();
      mostrarAlerta(
        `${plantaNombre} regada exitosamente. Humedad: ${sensorData.humedad}%, Nutrientes: ${sensorData.nutrientes}%`,
        "success"
      );
    } catch (error) {
      console.error("❌ Error al regar:", error);
      cerrarModal();
      mostrarAlerta("Error al regar la planta", "danger");
    }
  };

  // ✅ Función modificada para usar el modal
  const confirmarEliminar = async () => {
    if (!modal.plantaId) return;

    try {
      await eliminarPlanta(modal.plantaId);
      mostrarAlerta(
        `${modal.plantaInfo.nombre} eliminada correctamente`,
        "success"
      );
      await cargarPlantas();
      cerrarModal();
    } catch (error) {
      console.error("Error eliminando:", error);
      cerrarModal();
      mostrarAlerta("Error al eliminar la planta", "danger");
    }
  };

  const getDatosSensor = (plantaId) => {
    return (
      datosSensores[plantaId] || {
        humedad: 0,
        luz: 0,
        nutrientes: 0,
        actualizado: "Sin datos",
      }
    );
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <div style={{ fontSize: "24px" }}>⏳ Cargando plantas...</div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      {/* ✅ ALERTA */}
      <Alerta
        mensaje={alerta.mostrar ? alerta.mensaje : ""}
        tipo={alerta.tipo}
        onCerrar={cerrarAlerta}
      />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ margin: "0" }}> Mis Plantas</h2>
        <div>
          <button
            onClick={cargarPlantas}
            disabled={loading}
            style={{
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              padding: "8px 15px",
              borderRadius: "4px",
              cursor: loading ? "not-allowed" : "pointer",
              marginRight: "10px",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? "Actualizando..." : " Actualizar Lista"}
          </button>
          <small style={{ color: "#666" }}>
            {plantas.length} plantas • Actualizado:{" "}
            {new Date().toLocaleTimeString("es-ES", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </small>
        </div>
      </div>

      {plantas.length === 0 ? (
        <div
          style={{
            padding: "40px",
            textAlign: "center",
            backgroundColor: "#f8f9fa",
            borderRadius: "8px",
            border: "1px dashed #dee2e6",
          }}
        >
          <h3 style={{ color: "#6c757d" }}>📭 No hay plantas</h3>
          <p style={{ color: "#666" }}>Comienza agregando tu primera planta.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          {plantas.map((planta) => {
            const datosSensor = getDatosSensor(planta.id);
            const mostrarRiego = infoVisible[planta.id] === "riego";
            const mostrarSensor = infoVisible[planta.id] === "sensor";

            if (!datosSensor) return null;

            return (
              <div
                key={planta.id}
                style={{
                  border: "1px solid #e0e0e0",
                  borderRadius: "10px",
                  padding: "20px",
                  backgroundColor: "white",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "15px",
                  }}
                >
                  <div>
                    <h3 style={{ margin: "0 0 5px 0", color: "#2c3e50" }}>
                      🌱 {planta.nombre}
                    </h3>
                    <div style={{ color: "#7f8c8d", fontSize: "14px" }}>
                      <span style={{ marginRight: "15px" }}>
                        Tipo: {planta.tipo || "N/A"}
                      </span>
                      <span>
                        Plantada:{""}
                        {planta.fecha_plantacion
                          ? new Date(
                              planta.fecha_plantacion
                            ).toLocaleDateString("es-ES")
                          : "N/A"}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      onClick={() => toggleInfo(planta.id, "riego")}
                      style={{
                        backgroundColor: mostrarRiego ? "#17a2b8" : "white",
                        color: mostrarRiego ? "white" : "#17a2b8",
                        border: "1px solid #17a2b8",
                        padding: "8px 15px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "14px",
                      }}
                    >
                      {mostrarRiego ? " OCULTAR RIEGO" : " VER RIEGO"}
                    </button>

                    <button
                      onClick={() => toggleInfo(planta.id, "sensor")}
                      style={{
                        backgroundColor: mostrarSensor ? "#6f42c1" : "white",
                        color: mostrarSensor ? "white" : "#6f42c1",
                        border: "1px solid #6f42c1",
                        padding: "8px 15px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "14px",
                      }}
                    >
                      {mostrarSensor ? "▲ OCULTAR SENSOR" : " VER SENSOR"}
                    </button>

                    <button
                      onClick={() => abrirModal(planta.id, planta, "eliminar")}
                      style={{
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        padding: "8px 15px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontSize: "14px",
                      }}
                    >
                      ELIMINAR
                    </button>
                  </div>
                </div>

                {mostrarRiego && (
                  <div
                    style={{
                      marginTop: "15px",
                      padding: "20px",
                      backgroundColor: "#e3f2fd",
                      borderRadius: "8px",
                      border: "1px solid #bbdefb",
                    }}
                  >
                    <h4
                      style={{
                        marginTop: "0",
                        color: "#1565c0",
                        borderBottom: "1px solid #bbdefb",
                        paddingBottom: "10px",
                      }}
                    >
                      💧 Programa de Riego
                    </h4>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "15px",
                        marginBottom: "20px",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#546e7a",
                            marginBottom: "5px",
                          }}
                        >
                          ÚLTIMO RIEGO
                        </div>
                        <div
                          style={{
                            fontSize: "18px",
                            fontWeight: "bold",
                            color: "#1976d2",
                          }}
                        >
                          Hoy, 14:30
                        </div>
                      </div>

                      <div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#546e7a",
                            marginBottom: "5px",
                          }}
                        >
                          PRÓXIMO RIEGO
                        </div>
                        <div
                          style={{
                            fontSize: "18px",
                            fontWeight: "bold",
                            color: "#388e3c",
                          }}
                        >
                          {new Date(
                            Date.now() + 3 * 24 * 60 * 60 * 1000
                          ).toLocaleDateString("es-ES", {
                            weekday: "long",
                            day: "numeric",
                            month: "short",
                          })}
                        </div>
                      </div>

                      <div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#546e7a",
                            marginBottom: "5px",
                          }}
                        >
                          CANTIDAD AGUA
                        </div>
                        <div style={{ fontSize: "16px", color: "#1976d2" }}>
                          500 ml
                        </div>
                      </div>

                      <div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#546e7a",
                            marginBottom: "5px",
                          }}
                        >
                          CANTIDAD ABONO
                        </div>
                        <div style={{ fontSize: "16px", color: "#388e3c" }}>
                          50 ml
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => abrirModal(planta.id, planta, "regar")}
                      style={{
                        backgroundColor: "#28a745",
                        color: "white",
                        border: "none",
                        padding: "12px 20px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        width: "100%",
                        fontSize: "16px",
                        fontWeight: "bold",
                      }}
                    >
                      💦 REGAR AHORA ESTA PLANTA
                    </button>

                    <div
                      style={{
                        marginTop: "10px",
                        fontSize: "12px",
                        color: "#546e7a",
                        textAlign: "center",
                      }}
                    >
                      El riego actualizará automáticamente los datos del sensor
                    </div>
                  </div>
                )}

                {mostrarSensor && (
                  <div
                    style={{
                      marginTop: "15px",
                      padding: "20px",
                      backgroundColor: "#f3e5f5",
                      borderRadius: "8px",
                      border: "1px solid #e1bee7",
                    }}
                  >
                    <h4
                      style={{
                        marginTop: "0",
                        color: "#7b1fa2",
                        borderBottom: "1px solid #e1bee7",
                        paddingBottom: "10px",
                      }}
                    >
                      📡 Estado del Sensor
                    </h4>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: "15px",
                        marginBottom: "15px",
                      }}
                    >
                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "32px", marginBottom: "10px" }}>
                          💧
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#546e7a",
                            marginBottom: "5px",
                          }}
                        >
                          HUMEDAD
                        </div>
                        <div
                          style={{
                            fontSize: "24px",
                            fontWeight: "bold",
                            color: "#1976d2",
                          }}
                        >
                          {datosSensor.humedad}%
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color:
                              datosSensor.humedad < 40 ? "#f44336" : "#4caf50",
                          }}
                        >
                          {datosSensor.humedad < 40
                            ? "⚠️ Necesita riego"
                            : "✅ Óptima"}
                        </div>
                      </div>

                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "32px", marginBottom: "10px" }}>
                          ☀️
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#546e7a",
                            marginBottom: "5px",
                          }}
                        >
                          LUZ
                        </div>
                        <div
                          style={{
                            fontSize: "24px",
                            fontWeight: "bold",
                            color: "#ff9800",
                          }}
                        >
                          {datosSensor.luz} lux
                        </div>
                        <div style={{ fontSize: "12px", color: "#4caf50" }}>
                          ✅ Adecuada
                        </div>
                      </div>

                      <div style={{ textAlign: "center" }}>
                        <div style={{ fontSize: "32px", marginBottom: "10px" }}>
                          🌿
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#546e7a",
                            marginBottom: "5px",
                          }}
                        >
                          NUTRIENTES
                        </div>
                        <div
                          style={{
                            fontSize: "24px",
                            fontWeight: "bold",
                            color: "#388e3c",
                          }}
                        >
                          {datosSensor.nutrientes}%
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color:
                              datosSensor.nutrientes < 30
                                ? "#ff9800"
                                : "#4caf50",
                          }}
                        >
                          {datosSensor.nutrientes < 30
                            ? "⚠️ Bajo nivel"
                            : "✅ Normal"}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        textAlign: "center",
                        fontSize: "12px",
                        color: "#7b1fa2",
                      }}
                    >
                      Actualizado: {datosSensor.actualizado} • 🔄 Los datos se
                      actualizan automáticamente al regar
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div
        style={{
          marginTop: "30px",
          padding: "15px",
          textAlign: "center",
          color: "#666",
          fontSize: "14px",
          borderTop: "1px solid #eee",
        }}
      >
        <div>🌱 Sistema de Gestión de Huertos Inteligentes</div>
        <div style={{ fontSize: "12px", marginTop: "5px" }}>
          💧 Riego automático • 📡 Monitoreo en tiempo real • 🗃️{" "}
          {plantas.length} plantas activas
        </div>
      </div>

      {/* ✅ MODAL DE CONFIRMACIÓN */}
      <ModalConfirmacion
        mostrar={modal.mostrar}
        onCerrar={cerrarModal}
        onConfirmar={
          modal.tipo === "eliminar" ? confirmarEliminar : handleRegar
        }
        titulo={
          modal.tipo === "eliminar"
            ? "Confirmar Eliminación"
            : "Confirmar Riego"
        }
        mensaje={
          modal.plantaInfo
            ? modal.tipo === "eliminar"
              ? `¿Estás seguro de eliminar "${modal.plantaInfo.nombre}"? Esta acción no se puede deshacer.`
              : `¿Regar "${modal.plantaInfo.nombre}" con agua y abono?`
            : ""
        }
        textoConfirmar={modal.tipo === "eliminar" ? "Eliminar" : "Regar"}
        textoCancelar="Cancelar"
        tipo={modal.tipo === "eliminar" ? "danger" : "success"}
      />
    </div>
  );
}
