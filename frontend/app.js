import * as THREE from "./vendor/three.module.js";

const state = {
  overview: null,
  selectedFeatureId: "world-energy-anchor",
  globe: {
    scene: null,
    camera: null,
    renderer: null,
    earth: null,
    markers: [],
    raycaster: new THREE.Raycaster(),
    pointer: new THREE.Vector2()
  }
};

const formatter = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });
const EARTH_RADIUS = 1.55;

async function main() {
  state.overview = await fetch("/api/overview").then((response) => {
    if (!response.ok) {
      throw new Error(`Failed to load overview: ${response.status}`);
    }
    return response.json();
  });

  initGlobe();
  renderSidePanel();
  animate();
}

function initGlobe() {
  const canvas = document.getElementById("globe-canvas");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });

  camera.position.set(0, 0, 5.2);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const earth = createEarthMesh();
  scene.add(earth);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(EARTH_RADIUS * 1.04, 64, 64),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.09,
      side: THREE.BackSide
    })
  );
  scene.add(atmosphere);

  const light = new THREE.DirectionalLight(0xffffff, 2.2);
  light.position.set(-3, 2, 5);
  scene.add(light);
  scene.add(new THREE.AmbientLight(0x7dd3fc, 0.55));

  state.globe = { ...state.globe, scene, camera, renderer, earth };
  createMarkers();
  resizeGlobe();

  window.addEventListener("resize", resizeGlobe);
  canvas.addEventListener("click", handleGlobeClick);
}

function createEarthMesh() {
  const geometry = new THREE.SphereGeometry(EARTH_RADIUS, 96, 96);
  const material = new THREE.MeshStandardMaterial({
    color: 0x164e63,
    roughness: 0.86,
    metalness: 0.02
  });

  const earth = new THREE.Mesh(geometry, material);

  const grid = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.SphereGeometry(EARTH_RADIUS * 1.003, 24, 12)),
    new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.08 })
  );
  earth.add(grid);

  return earth;
}

function createMarkers() {
  const markerGroup = new THREE.Group();
  markerGroup.name = "energy-markers";

  state.overview.features.forEach((feature) => {
    const radius = feature.id === state.selectedFeatureId ? 0.075 : 0.052;
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 24, 24),
      new THREE.MeshBasicMaterial({ color: feature.color })
    );
    marker.position.copy(latLonToVector3(feature.latitude, feature.longitude, EARTH_RADIUS * 1.06));
    marker.userData.featureId = feature.id;

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 2.4, 24, 24),
      new THREE.MeshBasicMaterial({
        color: feature.color,
        transparent: true,
        opacity: feature.id === state.selectedFeatureId ? 0.18 : 0.08
      })
    );
    halo.position.copy(marker.position);

    markerGroup.add(halo);
    markerGroup.add(marker);
    state.globe.markers.push(marker);
  });

  state.globe.scene.add(markerGroup);
}

function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function handleGlobeClick(event) {
  const { renderer, camera, raycaster, pointer, markers } = state.globe;
  const rect = renderer.domElement.getBoundingClientRect();

  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const [hit] = raycaster.intersectObjects(markers);
  if (hit?.object?.userData?.featureId) {
    selectFeature(hit.object.userData.featureId);
  }
}

function selectFeature(featureId) {
  state.selectedFeatureId = featureId;
  const markerGroup = state.globe.scene.getObjectByName("energy-markers");
  markerGroup?.removeFromParent();
  state.globe.markers = [];
  createMarkers();
  renderSidePanel();
}

function resizeGlobe() {
  const { renderer, camera } = state.globe;
  const stage = document.querySelector(".globe-stage");
  const width = stage.clientWidth;
  const height = stage.clientHeight;

  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

function animate() {
  const { renderer, scene, camera, earth } = state.globe;
  earth.rotation.y += 0.0018;
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function renderSidePanel() {
  const feature = state.overview.features.find((item) => item.id === state.selectedFeatureId);
  const metrics = new Map(state.overview.metrics.map((metric) => [metric.id, metric]));
  const resources = new Map(state.overview.resources.map((resource) => [resource.id, resource]));
  const sources = new Map(state.overview.sources.map((source) => [source.id, source]));
  const markers = new Map(state.overview.learning_markers.map((marker) => [marker.id, marker]));

  document.getElementById("feature-title").textContent = feature.name;
  document.getElementById("feature-description").textContent = feature.description;

  renderFeatureTabs();
  renderMetricCards("metrics-list", feature.metric_ids.map((id) => metrics.get(id)), sources);
  renderResourceCards("resources-list", feature.resource_ids.map((id) => resources.get(id)), sources);
  renderLearningMarkers("learning-list", feature.learning_marker_ids.map((id) => markers.get(id)));
}

function renderFeatureTabs() {
  const tabs = document.getElementById("feature-tabs");
  tabs.replaceChildren(
    ...state.overview.features.map((feature) => {
      const button = document.createElement("button");
      button.className = feature.id === state.selectedFeatureId ? "feature-tab feature-tab--active" : "feature-tab";
      button.textContent = feature.name;
      button.addEventListener("click", () => selectFeature(feature.id));
      return button;
    })
  );
}

function renderMetricCards(containerId, metrics, sources) {
  const container = document.getElementById(containerId);
  const cards = metrics.filter(Boolean).map((metric) => {
    const card = document.createElement("article");
    card.className = "metric-card";
    card.innerHTML = `
      <p class="metric-name">${escapeHtml(metric.name)}</p>
      <p class="metric-meta">${escapeHtml(metric.geography)} · ${metric.year} · uncertainty ${metric.uncertainty}</p>
      <strong>${formatter.format(metric.value)} ${escapeHtml(metric.unit)}</strong>
      ${metric.notes ? `<p>${escapeHtml(metric.notes)}</p>` : ""}
    `;
    card.appendChild(renderSourceLinks(metric.source_ids, sources));
    return card;
  });

  container.replaceChildren(...(cards.length ? cards : [emptyState("No metrics attached yet.")]));
}

function renderResourceCards(containerId, resources, sources) {
  const container = document.getElementById(containerId);
  const cards = resources.filter(Boolean).map((resource) => {
    const card = document.createElement("article");
    card.className = "metric-card";
    const theoretical = resource.theoretical_power_tw
      ? `<strong>${formatter.format(resource.theoretical_power_tw)} TW theoretical</strong>`
      : "";

    card.innerHTML = `
      <p class="metric-name">${escapeHtml(resource.name)}</p>
      <p class="metric-meta">${escapeHtml(resource.geography)} · ${resource.resource_type} · uncertainty ${resource.uncertainty}</p>
      ${theoretical}
      <p>${escapeHtml(resource.practical_notes)}</p>
    `;
    card.appendChild(renderSourceLinks(resource.source_ids, sources));
    return card;
  });

  container.replaceChildren(...(cards.length ? cards : [emptyState("No resources attached yet.")]));
}

function renderLearningMarkers(containerId, learningMarkers) {
  const container = document.getElementById(containerId);
  const cards = learningMarkers.filter(Boolean).map((marker) => {
    const details = document.createElement("details");
    details.className = "learning-marker";
    details.innerHTML = `
      <summary><span>Learn</span>${escapeHtml(marker.title)}</summary>
      <p class="marker-concept">${escapeHtml(marker.concept)}</p>
      <p>${escapeHtml(marker.summary)}</p>
    `;
    return details;
  });

  container.replaceChildren(...cards);
}

function renderSourceLinks(sourceIds, sources) {
  const links = document.createElement("div");
  links.className = "source-links";

  sourceIds.forEach((sourceId) => {
    const source = sources.get(sourceId);
    if (!source) return;

    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = source.publisher;
    links.appendChild(link);
  });

  return links;
}

function emptyState(message) {
  const element = document.createElement("p");
  element.className = "empty-state";
  element.textContent = message;
  return element;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return replacements[character];
  });
}

main().catch((error) => {
  document.body.innerHTML = `
    <main class="app app--centered">
      <section class="error-panel">
        <p class="eyebrow">App failed to start</p>
        <h1>Open Energy Atlas</h1>
        <p>${escapeHtml(error.message)}</p>
      </section>
    </main>
  `;
});
