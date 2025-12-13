// services/api.js
import axios from 'axios';

// URL base del backend
const BASE_URL = 'http://localhost:5000';

// ========================================
// API de Plantas
// ========================================
export function getPlantas() {
  return axios.get(`${BASE_URL}/plantas`);
}

export function crearPlanta(data) {
  return axios.post(`${BASE_URL}/plantas`, data);
}

// Añade esta función junto a las demás
export const actualizarPlanta = async (id, datos) => {
  const response = await axios.put(`${API_URL}/plantas/${id}`, datos);
  return response.data;
};


export function eliminarPlanta(id) {
  return axios.delete(`${BASE_URL}/plantas/${id}`);
}

// ========================================
// API de Riego
// ========================================
export function getRiego() {
  return axios.get(`${BASE_URL}/riego`);
}

export function crearRiego(data) {
  console.log('📤 Enviando riego a:', `${BASE_URL}/riego`);
  console.log('📤 Datos:', data);
  return axios.post(`${BASE_URL}/riego`, data);
}

export function crearAbono(data) {
  console.log('📤 Enviando Abono a:', `${BASE_URL}/riego`);
  console.log('📤 Datos:', data);
  return axios.post(`${BASE_URL}/riego`, data);
}

export function actualizarRiego(id, data) {
  return axios.put(`${BASE_URL}/riego/${id}`, data);
}

export function actualizarAbono(id, data) {
  return axios.put(`${BASE_URL}/riego/${id}`, data);
}

export function eliminarRiego(id) {
  return axios.delete(`${BASE_URL}/riego/${id}`);
}

// ========================================
// API de Sensores
// ========================================
export function crearLecturaSensor(data) {
  console.log('📤 Enviando lectura sensor a:', `${BASE_URL}/sensor`);
  console.log('📤 Datos:', data);
  return axios.post(`${BASE_URL}/sensor`, data);
}

// ✅ CORREGIDO: Ruta correcta con /planta/
export function getUltimaLectura(plantaId) {
  return axios.get(`${BASE_URL}/sensor/planta/${plantaId}/ultima`);
}

// ✅ CORREGIDO: Ruta correcta con /planta/
export function getLecturasPlanta(plantaId, limit = 10) {
  return axios.get(`${BASE_URL}/sensor/planta/${plantaId}`, {
    params: { limit }
  });
}

// ✅ CORREGIDO: Ruta correcta con /planta/
export function getEstadisticasPlanta(plantaId) {
  return axios.get(`${BASE_URL}/sensor/planta/${plantaId}/estadisticas`);
}