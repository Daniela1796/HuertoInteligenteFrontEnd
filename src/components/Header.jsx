import logo from "../assets/Logotipo.svg";

export default function Header() {
  return (
    <header
      style={{
        backgroundColor: "#f4f6fc",
        padding: "1rem 2rem",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.08)",
        width: "100%",
      }}
    >
      <div className="container">
        {/* Logo y título en una fila */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between">
          {/* Logo */}
          <div className="mb-3 mb-md-0">
            <img
              src={logo}
              width="300"
              alt="Huerto Tecnológico"
              style={{
                cursor: "pointer",
                display: "block",
              }}
              onError={(e) => {
                console.error("Error cargando logo:", e.target.src);
                e.target.onerror = null;
                e.target.src =
                  "https://via.placeholder.com/200x60/2ecc71/FFFFFF?text=HUERTO+TEC";
              }}
            />
          </div>

          {/* Título */}
          <div className="text-center text-md-end">
            <h1
              className="mb-1"
              style={{ fontSize: "1.8rem", color: "#2c3e50" }}
            >
              <span className="text-success me-2"></span>
              Gestión del Huerto Tecnológico
            </h1>
            <p className="text-muted mb-0" style={{ fontSize: "0.9rem" }}>
              Sistema de monitoreo y riego inteligente
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
