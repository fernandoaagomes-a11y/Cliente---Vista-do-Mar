// db.js
// "Banco de dados" simples baseado em um arquivo JSON (data/site.json).
// Nao precisa de nenhuma dependencia nativa/compilada, entao instala e roda
// em qualquer lugar sem complicacao. Para o tamanho deste projeto (uma
// unica unidade, poucas listas curtas), um arquivo JSON e mais do que
// suficiente e bem mais simples de entender do que um banco SQL.

const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
const dataFile = path.join(dataDir, 'site.json');

// Conteudo de exemplo usado apenas na primeira execucao (quando o arquivo
// ainda nao existe). Depois disso, tudo e editado pelo painel /admin.
const DEFAULT_DATA = {
  settings: {
    unit_name: 'Apto 302 - Vista Mar',
    tagline_pt: 'Seja bem-vindo(a)!',
    tagline_en: 'Welcome!',
    tagline_es: 'Bienvenido(a)!',
    cover_photo_url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200',
    wifi_network: 'MinhaRedeWifi',
    wifi_password: 'senha1234',
    checkin_time: '15:00',
    checkout_time: '11:00',
    checkin_instructions_pt: 'Voce recebera o codigo da portaria por mensagem no dia da chegada. Va direto a portaria e informe seu nome.',
    checkin_instructions_en: 'You will receive the lobby access code by message on arrival day. Go straight to the front desk and give your name.',
    checkin_instructions_es: 'Recibira el codigo de la porteria por mensaje el dia de la llegada. Vaya directo a la recepcion e informe su nombre.',
    house_rules_pt: 'Proibido fumar dentro do apartamento. Nao e permitido som alto apos as 22h. Maximo de 4 hospedes.',
    house_rules_en: 'No smoking inside the apartment. No loud noise after 10pm. Maximum of 4 guests.',
    house_rules_es: 'Prohibido fumar dentro del apartamento. No se permite ruido fuerte despues de las 22h. Maximo 4 huespedes.',
    building_info_pt: 'O predio possui piscina (8h-20h), academia (24h) e portaria 24 horas. O elevador social fica a esquerda da portaria.',
    building_info_en: 'The building has a pool (8am-8pm), a 24h gym and 24h front desk. The social elevator is to the left of the lobby.',
    building_info_es: 'El edificio tiene piscina (8h-20h), gimnasio 24h y porteria 24 horas. El ascensor social esta a la izquierda de la porteria.',
  },
  contacts: [
    { id: 1, label_pt: 'Portaria', label_en: 'Front desk', label_es: 'Porteria', name: 'Portaria do predio', phone: '+55 11 90000-0001', sort_order: 1 },
    { id: 2, label_pt: 'Anfitriao', label_en: 'Host', label_es: 'Anfitrion', name: 'Fernando', phone: '+55 11 90000-0002', sort_order: 2 },
  ],
  recommendations: [
    { id: 1, name: 'Padaria Sao Jose', category: 'market', description_pt: 'Padaria com cafe da manha completo, a 5 minutos a pe.', description_en: 'Bakery with a full breakfast menu, 5 minutes on foot.', description_es: 'Panaderia con desayuno completo, a 5 minutos caminando.', photo_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800', sort_order: 1 },
    { id: 2, name: 'Restaurante do Porto', category: 'restaurant', description_pt: 'Comida caseira e frutos do mar, otimo custo-beneficio.', description_en: 'Home-style cooking and seafood, great value.', description_es: 'Comida casera y mariscos, muy buena relacion calidad-precio.', photo_url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800', sort_order: 2 },
    { id: 3, name: 'Farmacia Central', category: 'pharmacy', description_pt: 'Aberta 24 horas, a 2 quarteiroes da unidade.', description_en: 'Open 24 hours, 2 blocks from the unit.', description_es: 'Abierta las 24 horas, a 2 cuadras de la unidad.', photo_url: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800', sort_order: 3 },
  ],
  hospitals: [
    { id: 1, name: 'Hospital Municipal Central', phone: '+55 11 3000-0000', address: 'Rua das Flores, 100', notes_pt: 'A cerca de 10 minutos de carro.', notes_en: 'About a 10-minute drive.', notes_es: 'A unos 10 minutos en auto.', sort_order: 1 },
    { id: 2, name: 'Pronto Socorro 24h Sao Lucas', phone: '+55 11 3000-1111', address: 'Av. Principal, 500', notes_pt: 'Pronto atendimento, aberto 24 horas.', notes_en: '24-hour urgent care.', notes_es: 'Atencion de urgencia, abierto las 24 horas.', sort_order: 2 },
  ],
};

// Le o arquivo do disco. Se ainda nao existir, cria com os dados de exemplo.
function load() {
  if (!fs.existsSync(dataFile)) {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify(DEFAULT_DATA, null, 2));
  }
  return JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
}

// Grava o objeto inteiro de volta no disco.
function save(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// Gera o proximo id disponivel para uma lista (contatos, recomendacoes, hospitais).
function nextId(list) {
  return list.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}

// ---------- Configuracoes gerais ----------

function getSettings() {
  return load().settings;
}

function updateSettings(newSettings) {
  const data = load();
  data.settings = { ...data.settings, ...newSettings };
  save(data);
  return data.settings;
}

// ---------- Funcoes genericas de lista (usadas pelas 3 listas abaixo) ----------

function getList(listName) {
  return load()[listName];
}

function createItem(listName, item) {
  const data = load();
  const newItem = { ...item, id: nextId(data[listName]) };
  data[listName].push(newItem);
  save(data);
  return newItem;
}

function updateItem(listName, id, updates) {
  const data = load();
  const numericId = Number(id);
  const index = data[listName].findIndex((item) => item.id === numericId);
  if (index === -1) return null;
  data[listName][index] = { ...data[listName][index], ...updates, id: numericId };
  save(data);
  return data[listName][index];
}

function deleteItem(listName, id) {
  const data = load();
  const numericId = Number(id);
  data[listName] = data[listName].filter((item) => item.id !== numericId);
  save(data);
}

// ---------- Contatos de emergencia ----------

function getContacts() { return getList('contacts'); }
function createContact(data) { return createItem('contacts', data); }
function updateContact(id, data) { return updateItem('contacts', id, data); }
function deleteContact(id) { return deleteItem('contacts', id); }

// ---------- Recomendacoes ----------

function getRecommendations() { return getList('recommendations'); }
function createRecommendation(data) { return createItem('recommendations', data); }
function updateRecommendation(id, data) { return updateItem('recommendations', id, data); }
function deleteRecommendation(id) { return deleteItem('recommendations', id); }

// ---------- Hospitais ----------

function getHospitals() { return getList('hospitals'); }
function createHospital(data) { return createItem('hospitals', data); }
function updateHospital(id, data) { return updateItem('hospitals', id, data); }
function deleteHospital(id) { return deleteItem('hospitals', id); }

module.exports = {
  getSettings, updateSettings,
  getContacts, createContact, updateContact, deleteContact,
  getRecommendations, createRecommendation, updateRecommendation, deleteRecommendation,
  getHospitals, createHospital, updateHospital, deleteHospital,
};
