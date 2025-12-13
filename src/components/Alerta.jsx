function Alerta({ mensaje, tipo, onCerrar }) {
  if (!mensaje) return null;

  const tipoClase = {
    success: "alert-success",
    danger: "alert-danger",
    info: "alert-info",
    warning: "alert-warning",
  };

  return (
    <div
      className={`alert ${
        tipoClase[tipo] || "alert-info"
      } alert-dismissible fade show`}
      role="alert"
    >
      {mensaje}
      {onCerrar && (
        <button
          type="button"
          className="btn-close"
          onClick={onCerrar}
          aria-label="Cerrar"
        ></button>
      )}
    </div>
  );
}

export default Alerta;
