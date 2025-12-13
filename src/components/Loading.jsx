// components/Loading.jsx
function Loading({
  texto = "Cargando...",
  tamaño = "md",
  tipo = "spinner",
  overlay = false,
  color = "primary",
  fullscreen = false,
  className = "",
  visible = true,
}) {
  if (!visible) return null;

  // Colores Bootstrap
  const coloresValidos = [
    "primary",
    "secondary",
    "success",
    "danger",
    "warning",
    "info",
    "light",
    "dark",
  ];
  const colorFinal = coloresValidos.includes(color) ? color : "primary";

  // Estilos para overlay
  const estilosOverlay = {
    position: fullscreen ? "fixed" : "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    zIndex: 1050,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backdropFilter: "blur(3px)",
  };

  const renderSpinner = () => {
    switch (tipo) {
      case "dots":
        return (
          <div className="d-flex">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`spinner-grow text-${colorFinal} me-2`}
                style={{ animationDelay: `${i * 0.2}s` }}
                role="status"
              >
                <span className="visually-hidden">{texto}</span>
              </div>
            ))}
          </div>
        );

      case "bar":
        return (
          <div className="progress" style={{ width: "200px", height: "8px" }}>
            <div
              className={`progress-bar progress-bar-striped progress-bar-animated bg-${colorFinal}`}
              style={{ width: "100%" }}
            ></div>
          </div>
        );

      default: // spinner
        return (
          <div
            className={`spinner-border text-${colorFinal} ${
              tamaño !== "md" ? `spinner-border-${tamaño}` : ""
            }`}
            role="status"
          >
            <span className="visually-hidden">{texto}</span>
          </div>
        );
    }
  };

  const contenido = (
    <div
      className={`d-flex flex-column align-items-center justify-content-center ${className}`}
    >
      {renderSpinner()}

      {texto && (
        <p className={`mt-3 mb-0 text-${colorFinal} fw-medium`}>{texto}</p>
      )}
    </div>
  );

  if (overlay || fullscreen) {
    return <div style={estilosOverlay}>{contenido}</div>;
  }

  return contenido;
}

export default Loading;
