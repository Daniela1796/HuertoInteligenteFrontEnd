// components/ModalConfirmacion.jsx
function ModalConfirmacion({
  mostrar,
  onCerrar,
  onConfirmar,
  titulo,
  mensaje,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  tipo = "warning", // warning, danger, info, success
}) {
  if (!mostrar) return null;

  const tiposColores = {
    warning: "btn-warning",
    danger: "btn-danger",
    info: "btn-primary",
    success: "btn-success",
  };

  return (
    <div
      className="modal fade show"
      style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{titulo}</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onCerrar}
            ></button>
          </div>

          <div className="modal-body">
            <p>{mensaje}</p>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCerrar}
            >
              {textoCancelar}
            </button>

            <button
              type="button"
              className={`btn ${tiposColores[tipo] || "btn-warning"}`}
              onClick={onConfirmar}
            >
              {textoConfirmar}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModalConfirmacion;
