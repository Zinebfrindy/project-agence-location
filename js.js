const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");

// Colors - Ocean Gradient / Premium Dark
const C = {
  dark:    "0D1B2A",
  navy:    "1B2A4A",
  blue:    "1565C0",
  teal:    "00ACC1",
  cyan:    "26C6DA",
  white:   "FFFFFF",
  offwhite:"E8EDF5",
  muted:   "8BA3C0",
  card:    "152238",
  gold:    "F4C430",
};

const { FaCar, FaFileContract, FaTools, FaUsers, FaShieldAlt, FaMobile, FaChartBar, FaCheckCircle, FaExclamationTriangle, FaDatabase, FaLock, FaReact, FaNodeJs, FaServer, FaPrint, FaCogs, FaBell, FaChartLine, FaStar } = require("react-icons/fa");
const { MdSecurity, MdPayment, MdDashboard } = require("react-icons/md");

async function iconPng(IconComp, color = "#FFFFFF", size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComp, { color, size: String(size) })
  );
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

async function main() {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.author = "Zineb Frindy";
  pres.title = "Car Management - Application Web de Gestion de Location de Voitures";

  // SLIDE 1 — Cover
  {
    const sl = pres.addSlide();
    sl.background = { color: C.dark };
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.07, h: 5.625, fill: { color: C.teal }, line: { color: C.teal } });
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: { color: C.blue }, line: { color: C.blue } });
    const carIcon = await iconPng(FaCar, "#26C6DA", 512);
    sl.addImage({ data: carIcon, x: 6.8, y: 0.5, w: 2.5, h: 2.5 });
    sl.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 0.4, w: 2.8, h: 0.38, fill: { color: C.blue }, line: { color: C.blue }, rectRadius: 0.05 });
    sl.addText("Année Universitaire 2024–2025", { x: 0.5, y: 0.4, w: 2.8, h: 0.38, fontSize: 9, color: C.white, align: "center", valign: "middle", bold: true, margin: 0 });
    sl.addText("Car Management", { x: 0.5, y: 1.0, w: 6.0, h: 1.1, fontSize: 52, bold: true, color: C.white, fontFace: "Calibri", align: "left", margin: 0 });
    sl.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 2.05, w: 3.2, h: 0.06, fill: { color: C.teal }, line: { color: C.teal } });
    sl.addText("Application Web de Gestion\nde Location de Voitures", { x: 0.5, y: 2.2, w: 6.2, h: 0.9, fontSize: 16, color: C.offwhite, fontFace: "Calibri", align: "left", margin: 0 });
    const badges = ["React.js", "Node.js", "MySQL", "REST API"];
    badges.forEach((b, i) => {
      sl.addShape(pres.shapes.RECTANGLE, { x: 0.5 + i * 1.55, y: 3.25, w: 1.4, h: 0.38, fill: { color: C.navy }, line: { color: C.teal, width: 1.5 }, rectRadius: 0.05 });
      sl.addText(b, { x: 0.5 + i * 1.55, y: 3.25, w: 1.4, h: 0.38, fontSize: 10, color: C.cyan, align: "center", valign: "middle", bold: true, margin: 0 });
    });
    const features = ["Contrats de location", "Flotte & Maintenances", "Clients & Conducteurs", "Facturation & Paiements", "Sécurité & Rôles", "Tableau de bord"];
    features.forEach((f, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      sl.addShape(pres.shapes.RECTANGLE, { x: 0.5 + col * 3.2, y: 3.9 + row * 0.45, w: 3.0, h: 0.37, fill: { color: C.card }, line: { color: C.blue, width: 1 }, rectRadius: 0.05 });
      sl.addText("▸  " + f, { x: 0.5 + col * 3.2, y: 3.9 + row * 0.45, w: 3.0, h: 0.37, fontSize: 9.5, color: C.offwhite, align: "left", valign: "middle", bold: false, margin: 8 });
    });
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 5.25, w: 10, h: 0.375, fill: { color: C.navy }, line: { color: C.navy } });
    sl.addText("Projet de Fin d'Études · Soutenance    |    Réalisé par : Zineb Frindy", { x: 0.3, y: 5.25, w: 9.4, h: 0.375, fontSize: 10, color: C.muted, align: "left", valign: "middle", margin: 0 });
    sl.addText("1 / 12", { x: 9.0, y: 5.25, w: 0.8, h: 0.375, fontSize: 9, color: C.muted, align: "right", valign: "middle", margin: 0 });
  }

  function addHeader(sl, sectionLabel, title, slideNum) {
    sl.background = { color: C.dark };
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: { color: C.teal }, line: { color: C.teal } });
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.07, h: 5.625, fill: { color: C.blue }, line: { color: C.blue } });
    sl.addShape(pres.shapes.RECTANGLE, { x: 0.3, y: 0.18, w: 1.4, h: 0.32, fill: { color: C.blue }, line: { color: C.blue }, rectRadius: 0.04 });
    sl.addText(sectionLabel, { x: 0.3, y: 0.18, w: 1.4, h: 0.32, fontSize: 8.5, color: C.white, bold: true, align: "center", valign: "middle", margin: 0 });
    sl.addText(title, { x: 1.85, y: 0.14, w: 7.5, h: 0.42, fontSize: 19, bold: true, color: C.white, fontFace: "Calibri", align: "left", valign: "middle", margin: 0 });
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 5.25, w: 10, h: 0.375, fill: { color: C.navy }, line: { color: C.navy } });
    sl.addText("Car Management · Soutenance PFE    |    Zineb Frindy", { x: 0.3, y: 5.25, w: 8.5, h: 0.375, fontSize: 9, color: C.muted, align: "left", valign: "middle", margin: 0 });
    sl.addText(slideNum + " / 12", { x: 9.0, y: 5.25, w: 0.8, h: 0.375, fontSize: 9, color: C.muted, align: "right", valign: "middle", margin: 0 });
  }

  function makeCard(sl, x, y, w, h) {
    sl.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: C.card }, line: { color: C.navy, width: 1 }, shadow: { type: "outer", color: "000000", blur: 8, offset: 2, angle: 135, opacity: 0.3 } });
  }

  // SLIDE 2 — Contexte / Problématique
  {
    const sl = pres.addSlide();
    addHeader(sl, "CONTEXTE", "Problématique : Pourquoi ce projet ?", "2");
    const problems = [
      { icon: FaFileContract, title: "Gestion papier", desc: "Contrats manuscrits, risque de perte et d'erreurs" },
      { icon: FaCar, title: "Double réservation", desc: "Aucun système de vérification de disponibilité" },
      { icon: FaChartBar, title: "Suivi financier absent", desc: "Impossible de connaître le reste à payer en temps réel" },
      { icon: FaDatabase, title: "Zéro traçabilité", desc: "Historique des maintenances non centralisé" },
    ];
    for (let i = 0; i < problems.length; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 0.3 + col * 4.6;
      const y = 0.78 + row * 1.65;
      makeCard(sl, x, y, 4.4, 1.45);
      sl.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.08, h: 1.45, fill: { color: C.teal }, line: { color: C.teal } });
      const ico = await iconPng(problems[i].icon, "#26C6DA", 256);
      sl.addImage({ data: ico, x: x + 0.2, y: y + 0.42, w: 0.45, h: 0.45 });
      sl.addText(problems[i].title, { x: x + 0.78, y: y + 0.15, w: 3.4, h: 0.42, fontSize: 13, bold: true, color: C.white, fontFace: "Calibri", margin: 0 });
      sl.addText(problems[i].desc, { x: x + 0.78, y: y + 0.58, w: 3.4, h: 0.7, fontSize: 10.5, color: C.muted, fontFace: "Calibri", margin: 0 });
    }
    const stats = [{ val: "100%", label: "Processus manuels" }, { val: "0", label: "Système de suivi flotte" }, { val: "∞", label: "Risque d'erreur humaine" }];
    stats.forEach((s, i) => {
      const x = 0.3 + i * 3.17;
      makeCard(sl, x, 4.08, 2.95, 0.88);
      sl.addText(s.val, { x, y: 4.08, w: 2.95, h: 0.45, fontSize: 24, bold: true, color: C.gold, align: "center", valign: "bottom", margin: 0, fontFace: "Calibri" });
      sl.addText(s.label, { x, y: 4.5, w: 2.95, h: 0.36, fontSize: 9.5, color: C.muted, align: "center", valign: "top", margin: 0 });
    });
  }

  // SLIDE 3 — Solution
  {
    const sl = pres.addSlide();
    addHeader(sl, "SOLUTION", "La Solution : Une Plateforme Web Centralisée", "3");
    sl.addText("Un dashboard complet, sécurisé et responsive pour piloter toute l'activité de l'agence.", { x: 0.3, y: 0.7, w: 9.4, h: 0.42, fontSize: 12, color: C.muted, fontFace: "Calibri", align: "left", margin: 0 });
    const modules = [
      { icon: FaFileContract, title: "Contrats", desc: "Création, suivi et impression", color: "1565C0" },
      { icon: FaCar, title: "Flotte", desc: "Disponibilité & maintenances", color: "00838F" },
      { icon: FaUsers, title: "Clients", desc: "Fichier client complet", color: "558B2F" },
      { icon: MdPayment, title: "Paiements", desc: "Encaissement multi-mode", color: "E65100" },
      { icon: FaShieldAlt, title: "Sécurité", desc: "Rôles, JWT, soft-delete", color: "AD1457" },
      { icon: MdDashboard, title: "Dashboard", desc: "KPIs & alertes temps réel", color: "6A1B9A" },
    ];
    for (let i = 0; i < modules.length; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = 0.25 + col * 3.22;
      const y = 1.3 + row * 1.85;
      makeCard(sl, x, y, 3.0, 1.65);
      sl.addShape(pres.shapes.RECTANGLE, { x, y, w: 3.0, h: 0.07, fill: { color: modules[i].color }, line: { color: modules[i].color } });
      const ico = await iconPng(modules[i].icon, "#" + modules[i].color, 256);
      sl.addImage({ data: ico, x: x + 0.22, y: y + 0.22, w: 0.6, h: 0.6 });
      sl.addText(modules[i].title, { x: x + 0.95, y: y + 0.22, w: 1.9, h: 0.4, fontSize: 14, bold: true, color: C.white, fontFace: "Calibri", margin: 0 });
      sl.addText(modules[i].desc, { x: x + 0.95, y: y + 0.65, w: 1.9, h: 0.55, fontSize: 10, color: C.muted, fontFace: "Calibri", margin: 0 });
    }
  }

  // SLIDE 4 — Architecture Technique
  {
    const sl = pres.addSlide();
    addHeader(sl, "TECHNIQUE", "Architecture Technique : Stack Full-Stack", "4");
    const layers = [
      {
        icon: FaReact, label: "FRONTEND", color: "61DAFB", x: 0.25,
        items: ["React + Vite (Hot Module Reload)", "React Router (Navigation SPA)", "Axios (Requêtes HTTP)", "Tailwind CSS (Design responsive)", "Date-fns / React Datepicker", "React Hot Toast (Notifications)"]
      },
      {
        icon: FaNodeJs, label: "BACKEND", color: "68A063", x: 3.55,
        items: ["Express.js (Serveur API REST)", "Middlewares JWT (Protection routes)", "Bcrypt (Hash mots de passe)", "CORS (Séparation hôtes)", "Variables .env (Secrets)", "Architecture MVC"]
      },
      {
        icon: FaDatabase, label: "BASE DE DONNÉES", color: "F29111", x: 6.85,
        items: ["MySQL (SGBDR relationnel)", "MySQL2 (Driver Node.js)", "Modèle entité-relation", "Intégrité référentielle", "Requêtes préparées", "Clés étrangères"]
      },
    ];
    for (const layer of layers) {
      makeCard(sl, layer.x, 0.72, 3.0, 4.3);
      sl.addShape(pres.shapes.RECTANGLE, { x: layer.x, y: 0.72, w: 3.0, h: 0.85, fill: { color: layer.color }, line: { color: layer.color } });
      const ico = await iconPng(layer.icon, "#0D1B2A", 256);
      sl.addImage({ data: ico, x: layer.x + 0.15, y: 0.77, w: 0.55, h: 0.55 });
      sl.addText(layer.label, { x: layer.x + 0.75, y: 0.77, w: 2.15, h: 0.55, fontSize: 13, bold: true, color: C.dark, fontFace: "Calibri", valign: "middle", margin: 0 });
      layer.items.forEach((item, i) => {
        sl.addShape(pres.shapes.RECTANGLE, { x: layer.x + 0.15, y: 1.7 + i * 0.5, w: 0.09, h: 0.09, fill: { color: layer.color }, line: { color: layer.color } });
        sl.addText(item, { x: layer.x + 0.3, y: 1.65 + i * 0.5, w: 2.6, h: 0.42, fontSize: 9.5, color: C.offwhite, fontFace: "Calibri", margin: 0 });
      });
    }
    ["↔", "↔"].forEach((arr, i) => {
      sl.addText(arr, { x: 3.2 + i * 3.3, y: 2.7, w: 0.3, h: 0.5, fontSize: 20, color: C.teal, bold: true, align: "center", margin: 0 });
    });
  }

  // SLIDE 5 — Fonctionnalité 1: Contrats
  {
    const sl = pres.addSlide();
    addHeader(sl, "FONCTIONNALITÉ 1/4", "Gestion des Contrats de Location", "5");
    const statuses = ["En attente", "En cours", "Terminé", "Annulé"];
    const statusColors = ["F4C430", "1565C0", "2E7D32", "C62828"];
    statuses.forEach((s, i) => {
      sl.addShape(pres.shapes.RECTANGLE, { x: 0.3 + i * 2.33, y: 0.72, w: 1.95, h: 0.44, fill: { color: statusColors[i] }, line: { color: statusColors[i] }, rectRadius: 0.05 });
      sl.addText(s, { x: 0.3 + i * 2.33, y: 0.72, w: 1.95, h: 0.44, fontSize: 11, bold: true, color: C.white, align: "center", valign: "middle", margin: 0 });
      if (i < 3) sl.addText("→", { x: 2.22 + i * 2.33, y: 0.72, w: 0.15, h: 0.44, fontSize: 14, color: C.teal, bold: true, align: "center", valign: "middle", margin: 0 });
    });
    const col1 = ["Sélection du client, agent et véhicule", "Dates/heures de départ et retour", "Calcul automatique : durée, HT, TVA, TTC", "Suivi du reste à payer en temps réel", "Impression A4 professionnelle (Print Mode)", "Protection anti double-booking"];
    const col2 = ["Kilométrage relevé à chaque étape", "Niveau de carburant constaté", "Évaluation : carrosserie, vitres, pneus", "Présence roue de secours & accessoires", "Décision : Apte / Inapte à la circulation", "Champ observations (chocs, rayures)"];

    makeCard(sl, 0.25, 1.3, 4.55, 3.65);
    sl.addShape(pres.shapes.RECTANGLE, { x: 0.25, y: 1.3, w: 4.55, h: 0.5, fill: { color: C.blue }, line: { color: C.blue } });
    sl.addText("Création & Suivi de Contrat", { x: 0.35, y: 1.3, w: 4.35, h: 0.5, fontSize: 12, bold: true, color: C.white, valign: "middle", margin: 0 });
    col1.forEach((item, i) => {
      sl.addShape(pres.shapes.OVAL, { x: 0.42, y: 1.98 + i * 0.47, w: 0.14, h: 0.14, fill: { color: C.teal }, line: { color: C.teal } });
      sl.addText(item, { x: 0.62, y: 1.93 + i * 0.47, w: 3.97, h: 0.42, fontSize: 10, color: C.offwhite, margin: 0 });
    });

    makeCard(sl, 5.05, 1.3, 4.55, 3.65);
    sl.addShape(pres.shapes.RECTANGLE, { x: 5.05, y: 1.3, w: 4.55, h: 0.5, fill: { color: "00838F" }, line: { color: "00838F" } });
    sl.addText("État des Lieux Départ / Retour", { x: 5.15, y: 1.3, w: 4.35, h: 0.5, fontSize: 12, bold: true, color: C.white, valign: "middle", margin: 0 });
    col2.forEach((item, i) => {
      sl.addShape(pres.shapes.OVAL, { x: 5.22, y: 1.98 + i * 0.47, w: 0.14, h: 0.14, fill: { color: C.cyan }, line: { color: C.cyan } });
      sl.addText(item, { x: 5.42, y: 1.93 + i * 0.47, w: 3.97, h: 0.42, fontSize: 10, color: C.offwhite, margin: 0 });
    });
  }

  // SLIDE 6 — Fonctionnalité 2: Flotte
  {
    const sl = pres.addSlide();
    addHeader(sl, "FONCTIONNALITÉ 2/4", "Gestion de la Flotte & Maintenances", "6");
    const sections = [
      { title: "Fiche Véhicule", color: "1565C0", items: ["Marque, Modèle, Immatriculation", "Catégorie, Couleur, Kilométrage", "Statut disponibilité temps réel", "Ajout / modification / suppression"] },
      { title: "Maintenances", color: "00838F", items: ["Vidanges, réparations, révisions", "Coûts associés par intervention", "Sous-tableaux imbriqués (expand)", "Historique complet par véhicule"] },
      { title: "Assurances", color: "6A1B9A", items: ["Compagnie & numéro de police", "Prime et dates de couverture", "Alerte avant expiration", "Historique multi-polices"] },
    ];
    sections.forEach((sec, i) => {
      const x = 0.25 + i * 3.22;
      makeCard(sl, x, 0.72, 3.0, 3.55);
      sl.addShape(pres.shapes.RECTANGLE, { x, y: 0.72, w: 3.0, h: 0.55, fill: { color: sec.color }, line: { color: sec.color } });
      sl.addText(sec.title, { x: x + 0.15, y: 0.72, w: 2.7, h: 0.55, fontSize: 13, bold: true, color: C.white, valign: "middle", margin: 0 });
      sec.items.forEach((item, j) => {
        sl.addShape(pres.shapes.OVAL, { x: x + 0.2, y: 1.43 + j * 0.55, w: 0.14, h: 0.14, fill: { color: sec.color }, line: { color: sec.color } });
        sl.addText(item, { x: x + 0.42, y: 1.38 + j * 0.55, w: 2.5, h: 0.48, fontSize: 10.5, color: C.offwhite, margin: 0 });
      });
    });
    makeCard(sl, 0.25, 4.42, 9.5, 0.58);
    sl.addShape(pres.shapes.RECTANGLE, { x: 0.25, y: 4.42, w: 0.08, h: 0.58, fill: { color: C.gold }, line: { color: C.gold } });
    sl.addText("💡  Tableaux imbriqués : cliquer sur une ligne véhicule déroule son historique complet de maintenances inline.", { x: 0.45, y: 4.42, w: 9.1, h: 0.58, fontSize: 10.5, color: C.gold, valign: "middle", margin: 0, italic: true });
  }

  // SLIDE 7 — Fonctionnalité 3: Clients & Paiements
  {
    const sl = pres.addSlide();
    addHeader(sl, "FONCTIONNALITÉ 3/4", "Gestion des Clients & des Paiements", "7");
    makeCard(sl, 0.25, 0.72, 4.4, 3.0);
    sl.addShape(pres.shapes.RECTANGLE, { x: 0.25, y: 0.72, w: 4.4, h: 0.52, fill: { color: "558B2F" }, line: { color: "558B2F" } });
    const userIco = await iconPng(FaUsers, "#FFFFFF", 256);
    sl.addImage({ data: userIco, x: 0.35, y: 0.78, w: 0.38, h: 0.38 });
    sl.addText("Fichier Client", { x: 0.82, y: 0.72, w: 3.7, h: 0.52, fontSize: 13, bold: true, color: C.white, valign: "middle", margin: 0 });
    const c1 = ["Nom, Prénom, Pièce d'identité", "Permis de conduire & date d'expiration", "Adresse, téléphone, e-mail", "Historique complet des locations", "Second conducteur associable"];
    c1.forEach((item, i) => {
      sl.addShape(pres.shapes.OVAL, { x: 0.42, y: 1.42 + i * 0.45, w: 0.13, h: 0.13, fill: { color: "558B2F" }, line: { color: "558B2F" } });
      sl.addText(item, { x: 0.62, y: 1.37 + i * 0.45, w: 3.85, h: 0.42, fontSize: 10.5, color: C.offwhite, margin: 0 });
    });
    makeCard(sl, 5.0, 0.72, 4.65, 3.0);
    sl.addShape(pres.shapes.RECTANGLE, { x: 5.0, y: 0.72, w: 4.65, h: 0.52, fill: { color: "E65100" }, line: { color: "E65100" } });
    const payIco = await iconPng(MdPayment, "#FFFFFF", 256);
    sl.addImage({ data: payIco, x: 5.12, y: 0.78, w: 0.38, h: 0.38 });
    sl.addText("Suivi des Paiements", { x: 5.58, y: 0.72, w: 3.95, h: 0.52, fontSize: 13, bold: true, color: C.white, valign: "middle", margin: 0 });
    const c2 = ["Génération automatique des factures", "Modes : Espèces, Carte, Chèque, Virement", "Montant total · Payé · Reste à payer", "Historique des encaissements par contrat"];
    c2.forEach((item, i) => {
      sl.addShape(pres.shapes.OVAL, { x: 5.18, y: 1.42 + i * 0.45, w: 0.13, h: 0.13, fill: { color: "E65100" }, line: { color: "E65100" } });
      sl.addText(item, { x: 5.38, y: 1.37 + i * 0.45, w: 4.1, h: 0.42, fontSize: 10.5, color: C.offwhite, margin: 0 });
    });
    makeCard(sl, 0.25, 3.88, 9.5, 1.1);
    sl.addText("FLUX FINANCIER D'UN CONTRAT", { x: 0.45, y: 3.9, w: 9.1, h: 0.35, fontSize: 10, bold: true, color: C.teal, margin: 0 });
    const flux = ["Création\nContrat", "Facture\nAuto-générée", "Encaissements\nPartiels", "Solde\nApuré", "Contrat\nClôturé"];
    const fluxColors = ["1565C0", "00838F", "E65100", "558B2F", "6A1B9A"];
    flux.forEach((f, i) => {
      sl.addShape(pres.shapes.RECTANGLE, { x: 0.35 + i * 1.87, y: 4.28, w: 1.6, h: 0.58, fill: { color: fluxColors[i] }, line: { color: fluxColors[i] }, rectRadius: 0.05 });
      sl.addText(f, { x: 0.35 + i * 1.87, y: 4.28, w: 1.6, h: 0.58, fontSize: 9, bold: true, color: C.white, align: "center", valign: "middle", margin: 0 });
      if (i < 4) sl.addText("→", { x: 1.9 + i * 1.87, y: 4.28, w: 0.18, h: 0.58, fontSize: 14, color: C.muted, bold: true, align: "center", valign: "middle", margin: 0 });
    });
  }

  // SLIDE 8 — Fonctionnalité 4: Impression
  {
    const sl = pres.addSlide();
    addHeader(sl, "FONCTIONNALITÉ 4/4", "Impression & Exportation des Documents", "8");
    makeCard(sl, 0.25, 0.72, 4.55, 4.25);
    sl.addShape(pres.shapes.RECTANGLE, { x: 0.25, y: 0.72, w: 4.55, h: 0.55, fill: { color: C.blue }, line: { color: C.blue } });
    const printIco = await iconPng(FaPrint, "#FFFFFF", 256);
    sl.addImage({ data: printIco, x: 0.35, y: 0.78, w: 0.38, h: 0.38 });
    sl.addText("Print Mode Optimisé", { x: 0.82, y: 0.72, w: 3.8, h: 0.55, fontSize: 13, bold: true, color: C.white, valign: "middle", margin: 0 });
    const printItems = ["@media print : masquage de la navigation", "Mise en page A4 professionnelle", "Couleurs forcées (print-color-adjust)", "Polices lisibles à l'impression", "Marges et pagination automatiques", "Génération PDF via le navigateur"];
    for (let i = 0; i < printItems.length; i++) {
      const item = printItems[i];
      const checkIco = await iconPng(FaCheckCircle, "#26C6DA", 128);
      sl.addImage({ data: checkIco, x: 0.38, y: 1.44 + i * 0.51, w: 0.24, h: 0.24 });
      sl.addText(item, { x: 0.7, y: 1.39 + i * 0.51, w: 3.92, h: 0.45, fontSize: 10.5, color: C.offwhite, margin: 0 });
    }

    makeCard(sl, 5.05, 0.72, 4.55, 4.25);
    sl.addShape(pres.shapes.RECTANGLE, { x: 5.05, y: 0.72, w: 4.55, h: 0.55, fill: { color: "00838F" }, line: { color: "00838F" } });
    const docIco = await iconPng(FaFileContract, "#FFFFFF", 256);
    sl.addImage({ data: docIco, x: 5.15, y: 0.78, w: 0.38, h: 0.38 });
    sl.addText("Documents Générés", { x: 5.62, y: 0.72, w: 3.85, h: 0.55, fontSize: 13, bold: true, color: C.white, valign: "middle", margin: 0 });
    const docs = ["Contrat de location complet", "État des lieux (départ & retour)", "Facture client détaillée", "Reçu de paiement", "Rapport d'activité flotte", "Mise en page cohérente & brandée"];
    docs.forEach((item, i) => {
      sl.addShape(pres.shapes.RECTANGLE, { x: 5.22, y: 1.44 + i * 0.51, w: 0.1, h: 0.25, fill: { color: C.cyan }, line: { color: C.cyan } });
      sl.addText(item, { x: 5.42, y: 1.39 + i * 0.51, w: 4.0, h: 0.45, fontSize: 10.5, color: C.offwhite, margin: 0 });
    });
  }

  // SLIDE 9 — UI/UX
  {
    const sl = pres.addSlide();
    addHeader(sl, "UI / UX", "Interface Utilisateur & Expérience Dark Mode", "9");
    const features = [
      { title: "Dark Mode Complet", desc: "Thème sombre cohérent sur tous les composants : tableaux, formulaires, badges, modals", color: "1565C0" },
      { title: "Design Premium", desc: "Palette Navy/Blue professionnelle, hiérarchie typographique soignée, espacement généreux", color: "6A1B9A" },
      { title: "Responsive Design", desc: "Adapté aux écrans desktop, tablette et mobile grâce à Tailwind CSS", color: "00838F" },
      { title: "Composants Riches", desc: "Tableaux extensibles, badges d'état colorés, toasts de notification, filtres en temps réel", color: "AD1457" },
    ];
    features.forEach((f, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 0.25 + col * 4.85;
      const y = 0.72 + row * 2.08;
      makeCard(sl, x, y, 4.65, 1.88);
      sl.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.08, h: 1.88, fill: { color: f.color }, line: { color: f.color } });
      sl.addText(f.title, { x: x + 0.22, y: y + 0.18, w: 4.28, h: 0.44, fontSize: 13, bold: true, color: C.white, fontFace: "Calibri", margin: 0 });
      sl.addText(f.desc, { x: x + 0.22, y: y + 0.65, w: 4.28, h: 0.95, fontSize: 10.5, color: C.muted, fontFace: "Calibri", margin: 0 });
    });
    makeCard(sl, 0.25, 4.88, 9.5, 0.14);
    sl.addText("🚗  Car Management  |  Contrats  |  Véhicules  |  Clients  |  Paiements  |  Paramètres", { x: 0.25, y: 4.88, w: 9.5, h: 0.14, fontSize: 8, color: C.muted, align: "center", valign: "middle", margin: 0 });
  }

  // SLIDE 10 — Sécurité & Rôles
  {
    const sl = pres.addSlide();
    addHeader(sl, "SÉCURITÉ", "Sécurité & Gestion des Rôles Utilisateurs", "10");
    const roles = [
      { label: "Super-Admin (Zineb)", desc: "Accès exclusif : création & gestion des admins", color: "AD1457", w: 5.0, x: 2.5 },
      { label: "Administrateur", desc: "Accès complet à tous les modules", color: "1565C0", w: 6.5, x: 1.75 },
      { label: "Agent de Location", desc: "Contrats, clients, paiements, état des lieux", color: "00838F", w: 8.0, x: 1.0 },
    ];
    roles.forEach((r, i) => {
      sl.addShape(pres.shapes.RECTANGLE, { x: r.x, y: 0.78 + i * 0.95, w: r.w, h: 0.78, fill: { color: r.color }, line: { color: r.color }, rectRadius: 0.05 });
      sl.addText(r.label, { x: r.x + 0.2, y: 0.78 + i * 0.95, w: r.w - 0.4, h: 0.38, fontSize: 13, bold: true, color: C.white, valign: "bottom", margin: 0 });
      sl.addText(r.desc, { x: r.x + 0.2, y: 1.15 + i * 0.95, w: r.w - 0.4, h: 0.3, fontSize: 9.5, color: "FFECB3", valign: "top", margin: 0 });
      if (i < 2) sl.addText("↓", { x: 4.9, y: 1.53 + i * 0.95, w: 0.2, h: 0.2, fontSize: 14, color: C.muted, align: "center", margin: 0 });
    });
    const secFeatures = [
      { icon: FaLock, title: "JWT Authentication", desc: "Tokens signés, toutes les routes API protégées", color: "1565C0" },
      { icon: FaShieldAlt, title: "Bcrypt Password Hash", desc: "Mots de passe jamais stockés en clair", color: "6A1B9A" },
      { icon: FaDatabase, title: "Soft-Delete Users", desc: "Désactivation au lieu de suppression — préserve l'historique", color: "00838F" },
    ];
    for (let i = 0; i < secFeatures.length; i++) {
      const f = secFeatures[i];
      const x = 0.25 + i * 3.22;
      makeCard(sl, x, 3.62, 3.0, 1.35);
      sl.addShape(pres.shapes.RECTANGLE, { x, y: 3.62, w: 3.0, h: 0.08, fill: { color: f.color }, line: { color: f.color } });
      const ico = await iconPng(f.icon, "#" + f.color, 256);
      sl.addImage({ data: ico, x: x + 0.18, y: 3.75, w: 0.4, h: 0.4 });
      sl.addText(f.title, { x: x + 0.68, y: 3.7, w: 2.18, h: 0.38, fontSize: 11, bold: true, color: C.white, valign: "middle", margin: 0 });
      sl.addText(f.desc, { x: x + 0.18, y: 4.18, w: 2.68, h: 0.62, fontSize: 9.5, color: C.muted, margin: 0 });
    }
  }

  // SLIDE 11 — Défis Techniques
  {
    const sl = pres.addSlide();
    addHeader(sl, "DÉFIS TECHNIQUES", "Challenges Rencontrés & Solutions Apportées", "11");
    const challenges = [
      { prob: "Double-Booking : réservations conflictuelles", sol: "Validation côté serveur avec requête SQL vérifiant l'overlap de dates avant toute insertion" },
      { prob: "Sous-tableaux imbriqués", sol: "État React local par ligne (expand/collapse), requête lazy-loading des maintenances à l'ouverture" },
      { prob: "Impression fidèle en PDF / A4", sol: "@media print avec masquage CSS de l'UI, print-color-adjust: exact, breakpoints de page contrôlés" },
      { prob: "Sécurité & gestion des rôles hiérarchiques", sol: "Middleware JWT + décorateur de rôle sur chaque route — Super-Admin, Admin, Agent avec permissions granulaires" },
      { prob: "Intégrité des données avec soft-delete", sol: "Colonne 'is_active' en base + filtre systématique dans les requêtes — historique préservé sans contrainte FK" },
    ];
    for (let i = 0; i < challenges.length; i++) {
      const ch = challenges[i];
      const y = 0.72 + i * 0.88;
      makeCard(sl, 0.25, y, 9.5, 0.78);
      sl.addShape(pres.shapes.RECTANGLE, { x: 0.25, y, w: 0.08, h: 0.78, fill: { color: "C62828" }, line: { color: "C62828" } });
      const warnIco = await iconPng(FaExclamationTriangle, "#F4C430", 128);
      sl.addImage({ data: warnIco, x: 0.42, y: y + 0.22, w: 0.3, h: 0.3 });
      sl.addText(ch.prob, { x: 0.8, y: y + 0.06, w: 3.7, h: 0.38, fontSize: 10.5, bold: true, color: "EF9A9A", margin: 0 });
      sl.addShape(pres.shapes.RECTANGLE, { x: 4.55, y, w: 0.08, h: 0.78, fill: { color: "2E7D32" }, line: { color: "2E7D32" } });
      const checkIco = await iconPng(FaCheckCircle, "#66BB6A", 128);
      sl.addImage({ data: checkIco, x: 4.72, y: y + 0.22, w: 0.3, h: 0.3 });
      sl.addText(ch.sol, { x: 5.1, y: y + 0.06, w: 4.5, h: 0.65, fontSize: 9.5, color: "A5D6A7", margin: 0 });
    }
  }

  // SLIDE 12 — Conclusion
  {
    const sl = pres.addSlide();
    sl.background = { color: C.dark };
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: { color: C.teal }, line: { color: C.teal } });
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.07, h: 5.625, fill: { color: C.blue }, line: { color: C.blue } });
    sl.addText("Conclusion & Perspectives", { x: 0.3, y: 0.18, w: 8.0, h: 0.52, fontSize: 22, bold: true, color: C.white, fontFace: "Calibri", margin: 0 });
    sl.addText("Abouelkacim Car Management — Projet de Fin d'Études", { x: 0.3, y: 0.7, w: 9.0, h: 0.35, fontSize: 11, color: C.muted, margin: 0 });
    makeCard(sl, 0.25, 1.15, 4.55, 3.65);
    sl.addShape(pres.shapes.RECTANGLE, { x: 0.25, y: 1.15, w: 4.55, h: 0.52, fill: { color: C.blue }, line: { color: C.blue } });
    sl.addText("✓  CE QUI A ÉTÉ RÉALISÉ", { x: 0.35, y: 1.15, w: 4.35, h: 0.52, fontSize: 12, bold: true, color: C.white, valign: "middle", margin: 0 });
    const done = ["Application web full-stack complète et fonctionnelle", "Gestion des contrats avec anti double-booking", "Suivi complet de flotte, maintenances & assurances", "Système de rôles hiérarchiques sécurisé (JWT + Bcrypt)", "Print Mode professionnel (PDF/A4)", "Interface Dark Mode premium & responsive"];
    done.forEach((item, i) => {
      sl.addShape(pres.shapes.OVAL, { x: 0.42, y: 1.85 + i * 0.45, w: 0.13, h: 0.13, fill: { color: C.teal }, line: { color: C.teal } });
      sl.addText(item, { x: 0.62, y: 1.8 + i * 0.45, w: 3.92, h: 0.42, fontSize: 10, color: C.offwhite, margin: 0 });
    });
    makeCard(sl, 5.05, 1.15, 4.65, 3.65);
    sl.addShape(pres.shapes.RECTANGLE, { x: 5.05, y: 1.15, w: 4.65, h: 0.52, fill: { color: "6A1B9A" }, line: { color: "6A1B9A" } });
    sl.addText("→  PERSPECTIVES D'ÉVOLUTION", { x: 5.15, y: 1.15, w: 4.45, h: 0.52, fontSize: 12, bold: true, color: C.white, valign: "middle", margin: 0 });
    const persp = ["Application mobile (React Native)", "Statistiques avancées & graphiques interactifs", "Notifications SMS/email (Twilio, SendGrid)", "Multi-agences avec tenant isolation", "Signature électronique des contrats", "Intégration GPS & suivi véhicule IoT"];
    persp.forEach((item, i) => {
      sl.addShape(pres.shapes.RECTANGLE, { x: 5.22, y: 1.85 + i * 0.45, w: 0.1, h: 0.13, fill: { color: "CE93D8" }, line: { color: "CE93D8" } });
      sl.addText(item, { x: 5.42, y: 1.8 + i * 0.45, w: 4.12, h: 0.42, fontSize: 10, color: C.offwhite, margin: 0 });
    });
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 4.85, w: 10, h: 0.78, fill: { color: C.navy }, line: { color: C.navy } });
    sl.addText("Merci pour votre attention  —  Questions & Discussions", { x: 0.3, y: 4.85, w: 7.0, h: 0.78, fontSize: 14, bold: true, color: C.white, valign: "middle", margin: 0 });
    sl.addText("Zineb Frindy", { x: 7.5, y: 4.85, w: 2.2, h: 0.78, fontSize: 13, bold: true, color: C.teal, align: "right", valign: "middle", margin: 0 });
    sl.addText("12 / 12", { x: 9.0, y: 5.25, w: 0.8, h: 0.375, fontSize: 9, color: C.muted, align: "right", valign: "middle", margin: 0 });
  }

  await pres.writeFile({ fileName: "/home/itsmemk/Desktop/project/CarManagement_ZinebFrindy.pptx" });
  console.log("✅ Done!");
}

main().catch(console.error);
