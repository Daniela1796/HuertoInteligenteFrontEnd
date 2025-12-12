// ListaPlantasActualizable.jsx
import { useEffect, useState } from "react";
import {
  getPlantas,
  eliminarPlanta,
  crearRiego,
  crearLecturaSensor,
  getUltimaLectura, // ✅ Importar función para obtener última lectura
} from "../services/api";

export default function ListaPlantas() {
  const [plantas, setPlantas] = useState([]);
  const [infoVisible, setInfoVisible] = useState({});
  const [loading, setLoading] = useState(false);
  const [datosSensores, setDatosSensores] = useState({}); // ✅ Estado para guardar datos de sensores

  // Cargar plantas al montar el componente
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

      // ✅ Cargar datos de sensores para cada planta
      await cargarDatosSensores(datos);
    } catch (error) {
      console.error("❌ Error cargando plantas:", error);
      alert("Error al cargar plantas");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Nueva función para cargar datos de sensores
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
          console.log(
            `📡 Obteniendo sensor de planta ${planta.id} (${planta.nombre})`
          );
          const response = await getUltimaLectura(planta.id);
          console.log(
            `✅ Respuesta sensor planta ${planta.id}:`,
            response.data
          );

          const lectura = response.data?.data || response.data;

          // ✅ Si existe lectura, usarla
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
            console.log(
              `✅ Datos procesados planta ${planta.id}:`,
              nuevosDatos[planta.id]
            );
          } else {
            // ✅ Si NO existe lectura, crear una automáticamente
            console.log(
              `⚠️ No hay lectura para planta ${planta.id}, creando datos iniciales...`
            );

            // Crear lectura inicial con valores aleatorios bajos (necesita riego)
            const datosIniciales = {
              planta_id: planta.id,
              humedad: Math.floor(Math.random() * (50 - 30 + 1)) + 30, // 30-50% (bajo)
              luz: Math.floor(Math.random() * (700 - 600 + 1)) + 600, // 600-700 lux
              nutrientes: Math.floor(Math.random() * (40 - 20 + 1)) + 20, // 20-40% (bajo)
            };

            await crearLecturaSensor(datosIniciales);

            nuevosDatos[planta.id] = {
              humedad: datosIniciales.humedad,
              luz: datosIniciales.luz,
              nutrientes: datosIniciales.nutrientes,
              actualizado: "Ahora",
            };

            console.log(
              `✅ Lectura inicial creada para planta ${planta.id}:`,
              nuevosDatos[planta.id]
            );
          }
        } catch (error) {
          console.error(
            `❌ Error obteniendo sensor de planta ${planta.id}:`,
            error.message
          );

          // ✅ Crear lectura inicial incluso si hay error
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

            console.log(
              `✅ Lectura inicial creada (después de error) para planta ${planta.id}`
            );
          } catch (err2) {
            console.error(`❌ No se pudo crear lectura inicial:`, err2);
            nuevosDatos[planta.id] = {
              humedad: 0,
              luz: 0,
              nutrientes: 0,
              actualizado: "Sin datos",
            };
          }
        }
      }

      console.log("✅ Todos los datos de sensores:", nuevosDatos);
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

  const getRandomNatural = (base, variacion) => {
    const variacionReal =
      Math.floor(Math.random() * (variacion * 2 + 1)) - variacion;
    return Math.max(10, base + variacionReal); // Evitar valores negativos o muy bajos
  };

  const handleRegar = async (plantaId, plantaNombre) => {
    const cantidadAgua = getRandomNatural(500, 150); // Entre 350-650ml
    const cantidadAbono = getRandomNatural(50, 20); // Entre 30-70ml

    if (
      !confirm(
        `¿Regar "${plantaNombre}" con ${cantidadAgua}ml de agua y ${cantidadAbono}ml de abono?`
      )
    )
      return;

    try {
      console.log(`💧 Iniciando riego de ${plantaNombre}...`);

      const riegoData = {
        planta_id: plantaId,
        fecha_riego: new Date().toISOString().slice(0, 19).replace("T", " "),
        cantidad_agua: cantidadAgua,
        cantidad_abono: cantidadAbono,
        estado: "realizado",
      };

      console.log("📤 Enviando datos de riego:", riegoData);
      const responseRiego = await crearRiego(riegoData);
      console.log("✅ Riego registrado:", responseRiego);

      // 2. Actualizar sensor (simular efecto del riego)
      const sensorData = {
        planta_id: plantaId,
        humedad: Math.floor(Math.random() * (90 - 80 + 1)) + 80, // 80-90%
        luz: Math.floor(Math.random() * (750 - 650 + 1)) + 650, // 650-750 lux
        nutrientes: Math.floor(Math.random() * (65 - 55 + 1)) + 55, // 55-65%
      };

      console.log("📤 Enviando datos de sensor:", sensorData);
      const responseSensor = await crearLecturaSensor(sensorData);
      console.log("✅ Sensor actualizado:", responseSensor);

      // 3. Actualizar SOLO los datos del sensor de esta planta en el estado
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

      // 4. Mostrar mensaje de éxito SIN recargar toda la lista
      alert(
        `✅ ${plantaNombre} regada exitosamente\n\n` +
          `💧 Humedad actualizada a: ${sensorData.humedad}%\n` +
          `🌿 Nutrientes actualizados a: ${sensorData.nutrientes}%\n` +
          `📅 Riego registrado: ${new Date().toLocaleDateString("es-ES")}`
      );

      // ❌ ELIMINAR esta línea que recarga todo:
      // await cargarPlantas();
    } catch (error) {
      console.error("❌ Error completo:", error);
      console.error("❌ Response:", error.response);
      console.error("❌ Data:", error.response?.data);

      alert(
        `❌ Error al regar:\n${
          error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          "Error desconocido"
        }`
      );
    }
  };

  const eliminar = async (plantaId, plantaNombre) => {
    if (!confirm(`¿Eliminar ${plantaNombre}?`)) return;

    try {
      await eliminarPlanta(plantaId);
      alert(`🗑️ ${plantaNombre} eliminada`);
      await cargarPlantas(); // Recargar lista
    } catch (error) {
      console.error("Error eliminando:", error);
      alert("Error al eliminar");
    }
  };

  const getDatosSensor = (plantaId) => {
    // ✅ Ahora devuelve datos reales del estado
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
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h2 style={{ margin: "0" }}>🌿 Mis Plantas</h2>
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
            🔄 {loading ? "Actualizando..." : "Actualizar Lista"}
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

            // ✅ Verificar que datosSensor existe antes de usarlo
            if (!datosSensor) {
              return null; // No renderizar si no hay datos
            }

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
                {/* Encabezado */}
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
                        📌 Tipo: {planta.tipo || "N/A"}
                      </span>
                      <span>
                        📅 Plantada:{" "}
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
                      {mostrarRiego ? "▲ OCULTAR RIEGO" : "💧 VER RIEGO"}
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
                      {mostrarSensor ? "▲ OCULTAR SENSOR" : "📡 VER SENSOR"}
                    </button>

                    <button
                      onClick={() => eliminar(planta.id, planta.nombre)}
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
                      🗑️ ELIMINAR
                    </button>
                  </div>
                </div>

                {/* Panel de RIEGO (expandible) */}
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
                      onClick={() => handleRegar(planta.id, planta.nombre)}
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
                      REGAR AHORA ESTA PLANTA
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

                {/* Panel de SENSOR (expandible) */}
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
                      📅 Actualizado: {datosSensor.actualizado} • 🔄 Los datos
                      se actualizan automáticamente al regar
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pie de página */}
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
    </div>
  );
}
