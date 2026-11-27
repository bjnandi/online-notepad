const editor = document.querySelector("#editor");
const titleInput = document.querySelector("#documentTitle");
const fileInput = document.querySelector("#fileInput");
const newDocButton = document.querySelector("#newDoc");
const downloadButton = document.querySelector("#downloadDoc");
const copyButton = document.querySelector("#copyDoc");
const tabbar = document.querySelector("#tabbar");
const saveState = document.querySelector("#saveState");
const lineCount = document.querySelector("#lineCount");
const wordCount = document.querySelector("#wordCount");
const charCount = document.querySelector("#charCount");

// ============= THREE.JS 3D BACKGROUND =============
function initThreeJS() {
  // Scene setup
  const container = document.getElementById("canvas-container");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0xf4c84c, 0.1);
  container.appendChild(renderer.domElement);
  
  camera.position.z = 5;
  
  // Create floating cubes
  const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
  const material = new THREE.MeshPhongMaterial({ 
    color: 0x1685a5,
    emissive: 0x0a3d4a,
    wireframe: false,
    shininess: 100
  });
  
  const cubes = [];
  for (let i = 0; i < 8; i++) {
    const cube = new THREE.Mesh(geometry, material.clone());
    cube.position.set(
      (Math.random() - 0.5) * 15,
      (Math.random() - 0.5) * 15,
      (Math.random() - 0.5) * 15
    );
    cube.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    cube.velocity = {
      x: (Math.random() - 0.5) * 0.02,
      y: (Math.random() - 0.5) * 0.02,
      z: (Math.random() - 0.5) * 0.02,
      rx: (Math.random() - 0.5) * 0.01,
      ry: (Math.random() - 0.5) * 0.01,
      rz: (Math.random() - 0.5) * 0.01
    };
    scene.add(cube);
    cubes.push(cube);
  }
  
  // Add floating spheres
  const sphereGeometry = new THREE.SphereGeometry(0.3, 32, 32);
  const sphereMaterial = new THREE.MeshPhongMaterial({ 
    color: 0xf4c84c,
    emissive: 0xa68c3f,
    wireframe: false,
    shininess: 80
  });
  
  const spheres = [];
  for (let i = 0; i < 5; i++) {
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial.clone());
    sphere.position.set(
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 20,
      (Math.random() - 0.5) * 20
    );
    sphere.velocity = {
      x: (Math.random() - 0.5) * 0.015,
      y: (Math.random() - 0.5) * 0.015,
      z: (Math.random() - 0.5) * 0.015
    };
    scene.add(sphere);
    spheres.push(sphere);
  }
  
  // Add lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  
  const pointLight1 = new THREE.PointLight(0x1685a5, 1);
  pointLight1.position.set(10, 10, 10);
  scene.add(pointLight1);
  
  const pointLight2 = new THREE.PointLight(0xf4c84c, 0.8);
  pointLight2.position.set(-10, -10, 10);
  scene.add(pointLight2);
  
  // Animation loop
  function animate() {
    requestAnimationFrame(animate);
    
    // Animate cubes
    cubes.forEach(cube => {
      cube.position.x += cube.velocity.x;
      cube.position.y += cube.velocity.y;
      cube.position.z += cube.velocity.z;
      
      cube.rotation.x += cube.velocity.rx;
      cube.rotation.y += cube.velocity.ry;
      cube.rotation.z += cube.velocity.rz;
      
      // Wrap around
      if (cube.position.x > 10) cube.position.x = -10;
      if (cube.position.x < -10) cube.position.x = 10;
      if (cube.position.y > 10) cube.position.y = -10;
      if (cube.position.y < -10) cube.position.y = 10;
      if (cube.position.z > 10) cube.position.z = -10;
      if (cube.position.z < -10) cube.position.z = 10;
    });
    
    // Animate spheres
    spheres.forEach(sphere => {
      sphere.position.x += sphere.velocity.x;
      sphere.position.y += sphere.velocity.y;
      sphere.position.z += sphere.velocity.z;
      
      // Wrap around
      if (sphere.position.x > 12) sphere.position.x = -12;
      if (sphere.position.x < -12) sphere.position.x = 12;
      if (sphere.position.y > 12) sphere.position.y = -12;
      if (sphere.position.y < -12) sphere.position.y = 12;
      if (sphere.position.z > 12) sphere.position.z = -12;
      if (sphere.position.z < -12) sphere.position.z = 12;
    });
    
    renderer.render(scene, camera);
  }
  animate();
  
  // Handle window resize
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

// Initialize Three.js when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initThreeJS);
} else {
  initThreeJS();
}
// ============= END THREE.JS =============

const STORAGE_KEY = "notepad-app-tabs";
const LEGACY_STORAGE_KEY = "notepad-app-draft";
let saveTimer;
let documents = [];
let activeDocumentId;

function createDocument(title = "Untitled", text = "") {
  return {
    id: window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
    title,
    text,
  };
}

function getActiveDocument() {
  return documents.find((doc) => doc.id === activeDocumentId) || documents[0];
}

function pluralize(count, label) {
  return `${count} ${label}${count === 1 ? "" : "s"}`;
}

function updateStats() {
  const text = editor.value;
  const lines = text.length === 0 ? 1 : text.split(/\n/).length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  lineCount.textContent = pluralize(lines, "line");
  wordCount.textContent = pluralize(words, "word");
  charCount.textContent = pluralize(text.length, "character");
}

function syncActiveDocument() {
  const activeDoc = getActiveDocument();
  if (!activeDoc) return;

  activeDoc.title = titleInput.value.trim() || "Untitled";
  activeDoc.text = editor.value;
}

function renderTabs() {
  tabbar.innerHTML = "";

  documents.forEach((doc) => {
    const tab = document.createElement("button");
    tab.className = "document-tab";
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", String(doc.id === activeDocumentId));
    tab.title = doc.title || "Untitled";
    tab.dataset.documentId = doc.id;

    const label = document.createElement("span");
    label.textContent = doc.title || "Untitled";
    tab.append(label);

    if (documents.length > 1) {
      const close = document.createElement("span");
      close.className = "tab-close";
      close.textContent = "x";
      close.setAttribute("aria-hidden", "true");
      tab.append(close);
    }

    tabbar.append(tab);
  });
}

function displayActiveDocument() {
  const activeDoc = getActiveDocument();
  if (!activeDoc) return;

  activeDocumentId = activeDoc.id;
  titleInput.value = activeDoc.title || "Untitled";
  editor.value = activeDoc.text || "";
  renderTabs();
  updateStats();
}

function persistDraft() {
  syncActiveDocument();

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      activeDocumentId,
      documents,
    }),
  );
  saveState.textContent = "Draft saved";
  renderTabs();
}

function queueSave() {
  saveState.textContent = "Saving...";
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(persistDraft, 250);
}

function loadDraft() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    const legacySaved = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacySaved) {
      try {
        const draft = JSON.parse(legacySaved);
        documents = [createDocument(draft.title || "Untitled", draft.text || "")];
        activeDocumentId = documents[0].id;
        displayActiveDocument();
        persistDraft();
        return;
      } catch {
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    }

    documents = [createDocument()];
    activeDocumentId = documents[0].id;
    displayActiveDocument();
    return;
  }

  try {
    const draft = JSON.parse(saved);
    documents = Array.isArray(draft.documents)
      ? draft.documents.map((doc) => ({
          id: doc.id || createDocument().id,
          title: doc.title || "Untitled",
          text: doc.text || "",
        }))
      : [];
    activeDocumentId = draft.activeDocumentId;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }

  if (documents.length === 0) {
    documents = [createDocument()];
  }

  if (!documents.some((doc) => doc.id === activeDocumentId)) {
    activeDocumentId = documents[0].id;
  }

  displayActiveDocument();
}

function addDocument(title = "Untitled", text = "") {
  syncActiveDocument();

  const newDoc = createDocument(title, text);
  documents.push(newDoc);
  activeDocumentId = newDoc.id;
  displayActiveDocument();
  persistDraft();
  editor.focus();
}

function switchDocument(documentId) {
  if (documentId === activeDocumentId) return;

  syncActiveDocument();
  activeDocumentId = documentId;
  displayActiveDocument();
  persistDraft();
  editor.focus();
}

function closeDocument(documentId) {
  if (documents.length === 1) return;

  syncActiveDocument();

  const closingIndex = documents.findIndex((doc) => doc.id === documentId);
  if (closingIndex === -1) return;

  const closingDocument = documents[closingIndex];
  const hasContent = closingDocument.text.trim() || closingDocument.title.trim() !== "Untitled";
  if (hasContent && !window.confirm(`Close "${closingDocument.title || "Untitled"}"?`)) return;

  documents.splice(closingIndex, 1);

  if (documentId === activeDocumentId) {
    const nextDocument = documents[closingIndex] || documents[closingIndex - 1] || documents[0];
    activeDocumentId = nextDocument.id;
  }

  displayActiveDocument();
  persistDraft();
  editor.focus();
}

function downloadDocument() {
  const title = titleInput.value.trim() || "Untitled";
  const fileName = `${title.replace(/[\\/:*?"<>|]+/g, "-") || "Untitled"}.txt`;
  const blob = new Blob([editor.value], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

async function copyDocument() {
  try {
    await navigator.clipboard.writeText(editor.value);
    saveState.textContent = "Copied";
    window.setTimeout(() => {
      saveState.textContent = "Draft saved";
    }, 1000);
  } catch {
    editor.select();
    document.execCommand("copy");
  }
}

function openFile(event) {
  const [file] = event.target.files;
  if (!file) return;

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    addDocument(file.name.replace(/\.[^.]+$/, "") || "Untitled", String(reader.result || ""));
  });
  reader.readAsText(file);
  fileInput.value = "";
}

editor.addEventListener("input", () => {
  updateStats();
  syncActiveDocument();
  queueSave();
});

titleInput.addEventListener("input", () => {
  syncActiveDocument();
  renderTabs();
  queueSave();
});
newDocButton.addEventListener("click", () => addDocument());
downloadButton.addEventListener("click", downloadDocument);
copyButton.addEventListener("click", copyDocument);
fileInput.addEventListener("change", openFile);
tabbar.addEventListener("click", (event) => {
  const tab = event.target.closest(".document-tab");
  if (!tab) return;

  const documentId = tab.dataset.documentId;
  if (event.target.closest(".tab-close")) {
    closeDocument(documentId);
    return;
  }

  switchDocument(documentId);
});

window.addEventListener("keydown", (event) => {
  const shortcut = event.ctrlKey || event.metaKey;
  if (!shortcut) return;

  if (event.key.toLowerCase() === "s") {
    event.preventDefault();
    downloadDocument();
  }

  if (event.key.toLowerCase() === "o") {
    event.preventDefault();
    fileInput.click();
  }
});

loadDraft();

// Register Service Worker for PWA support
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch((error) => {
    console.log('Service Worker registration failed:', error);
  });
}

